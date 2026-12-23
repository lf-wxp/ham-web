//! 一次按 key 的增量同步：把 [`crate::delta`] 的三方对比串成「取回 → 落到本机 → 上传」。
//!
//! 引擎对云端（[`Cloud`]）与本机（[`Device`]）都是泛型的：浏览器里它们是真实的 HTTP 请求和 `localStorage` /
//! IndexedDB，测试里是内存里的假云端和假设备——**同一份算法**既被前端使用，也能在原生环境里用多台设备
//! 反复同步来穷举验证（见本文件的测试），而不是在测试里另写一份「差不多」的。
//!
//! # 一轮的步骤
//!
//! 1. 问云端要清单，读本机现在的内容，三方对比（基线、本机、云端）；
//! 2. （仅 [`Mode::Startup`]）把云端的变化落到本机：覆盖、合并、删除。**两边都改了默认做合并**，
//!    不再停下来请用户手动处理；落之前本机必须还是读快照时的样子，否则用户这期间动过数据，放弃这一轮重来；
//! 3. 重新读本机再对比一次，把本机的改动（含刚合并出的结果）按 key 上传，每个 key 带着「我看到的云端那一版」，
//!    云端对不上整批作废（[`Cloud::is_stale`]），整轮重来；
//! 4. 把每个 key 两侧的摘要记进基线，交给调用方保存。
//!
//! # 两种模式
//!
//! 页面刚打开时（[`Mode::Startup`]）用户还没动页面，可以把云端的变化落到本机。之后的自动写入
//! （[`Mode::PushOnly`]）只上传：页面里的信号已经读过存储，中途改写存储，用户下一次操作就会拿旧值盖掉它。
//! 这时遇到需要写本机的变化（取回、删除、合并）都留到下次打开（计入 [`Outcome::deferred`]），不打扰用户。
//!
//! # 几道保险
//!
//! - 云端是空的：基线作废，把本机全部传上去，**不**当成「云端把所有东西都删了」；
//! - 一轮要删的 key 太多（[`suspicious`]）：多半是浏览器清了站点数据而不是用户真的删了这么多，停下来问；
//! - 一轮最多重来 [`MAX_ATTEMPTS`] 次，不会在忙碌的云端上空转。

use std::collections::{BTreeMap, BTreeSet};

use crate::account::{Change, PushResponse, SyncManifest};
use crate::backup_merge::{
  image_ids_for_existing_log, merge_logbook_with_ids, needs_common_base, retained_image_ids,
};
use crate::delta::{
  Action, Base, Digest, Manifest, Plan, Synced, in_scope, is_image, manifest_of, plan,
};
use crate::logbook::Logbook;
use crate::qsl_image;
use crate::remote_sync::Fingerprint;

/// 一轮最多重来几次（本机中途被改、云端被别处抢先写）。
pub const MAX_ATTEMPTS: usize = 3;

/// 云端。
///
/// 方法不要求 `Send`：浏览器里是单线程，原生测试也不跨线程。
#[allow(async_fn_in_trait)]
pub trait Cloud {
  type Error;

  /// 云端的清单；还没有备份为 `None`。
  async fn manifest(&mut self) -> Result<Option<SyncManifest>, Self::Error>;

  /// 取指定 key 的值（云端已经没有的不在结果里）。
  async fn pull(&mut self, keys: &[String]) -> Result<BTreeMap<String, String>, Self::Error>;

  /// 按 key 上传改动。云端上有 key 已经不是改动里的 `base`，整批不生效。
  async fn push(&mut self, changes: Vec<Change>) -> Result<PushResponse, Self::Error>;

  /// 这个错误是「云端已经不是你看到的那一版」吗（`412`）。是的话整轮重来，而不是当成失败。
  fn is_stale(error: &Self::Error) -> bool;
}

/// 本机。
#[allow(async_fn_in_trait)]
pub trait Device {
  type Error;

  /// 本机现在要同步的内容。设备专属的 key 可以不去掉（引擎自己按 [`in_scope`] 过滤）；
  /// 是否带 QSL 影像由设备按自己的选项决定，并要与 [`Options::include_images`] 一致。
  async fn snapshot(&mut self) -> Result<BTreeMap<String, String>, Self::Error>;

  /// 把云端的变化落到本机。
  ///
  /// 落之前先核对：`edits` 涉及的每个 key，本机现在的摘要必须等于 `expect` 里的（`expect` 里没有 = 本机没有）。
  /// 对不上说明用户在读快照之后动了数据，**一个 key 都不要写**，返回 [`Applied::LocalChanged`]。
  async fn apply(&mut self, edits: &Edits, expect: &Manifest) -> Result<Applied, Self::Error>;

  /// 基线推进到了这一步，调用方可以先存下来。
  ///
  /// 引擎在每次落盘本机（[`Device::apply`]）之后、每一批上传成功之后调用。不这样做的话，基线要等整轮
  /// 结束才交给调用方：上传分批时，第一批已经写进云端、第二批还没发，这时关掉页面，已写进云端的 key
  /// 在本机没有基线——本机文本与云端规范文本的摘要往往不同，下次启动会被当成「两边都改了」，
  /// 累计类的 key 因此误报冲突。默认什么都不做（测试里的假设备不需要）。
  fn checkpoint(&mut self, _base: &Base) {}
}

/// 要落到本机的变化。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Edits {
  /// 直接写入的值（日志与影像合并时已经一并换成本机编号）。
  pub set: BTreeMap<String, String>,
  /// 云端的值，与本机现有的合并（合并规则见 [`crate::backup_merge::merge_value`]）。
  pub merge: BTreeMap<String, String>,
  /// 本机也删掉。
  pub remove: Vec<String>,
}

impl Edits {
  /// 涉及的全部 key。
  pub fn keys(&self) -> impl Iterator<Item = &String> {
    self
      .set
      .keys()
      .chain(self.merge.keys())
      .chain(self.remove.iter())
  }

  /// 有没有要写的。
  #[must_use]
  pub fn is_empty(&self) -> bool {
    self.set.is_empty() && self.merge.is_empty() && self.remove.is_empty()
  }
}

/// [`Device::apply`] 的结果。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Applied {
  /// 已写入。`skipped` 是**没有**写进去的 key（内容不合格、没有合并规则能处理……）：
  /// 引擎不给它们记基线，否则下一轮会把「本机没有」当成「用户删了」传给云端。
  Done { skipped: Vec<String> },
  /// 本机在读快照之后又变了：什么都没写，这一轮要重来。
  LocalChanged,
}

impl Applied {
  /// 全部写进去了。
  #[must_use]
  pub const fn all() -> Self {
    Self::Done {
      skipped: Vec::new(),
    }
  }
}

/// 一轮的模式（见模块文档「两种模式」）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Mode {
  /// 页面刚打开：可以把云端的变化落到本机。
  Startup,
  /// 之后的自动写入：只上传。
  PushOnly,
}

/// 一轮的选项。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Options {
  pub mode: Mode,
  /// 同步 QSL 影像吗（账号通道可以选择不同步）。
  pub include_images: bool,
  /// 本机是全新的（没有用户数据，有的只是应用自己写的默认值）：两边都有而不同的 key 以云端为准。
  pub prefer_remote: bool,
}

/// 一轮同步失败。
#[derive(Debug, PartialEq, Eq)]
pub enum Error<C, D> {
  Cloud(C),
  Device(D),
}

/// 一轮没能完成的原因。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Problem {
  /// 一次要删很多 key，多半不是用户真想删（见 [`suspicious`]）：请用户确认。
  SuspiciousDeletions(Vec<String>),
  /// 重来了 [`MAX_ATTEMPTS`] 次，本机或云端一直在变：稍后再试。
  Busy,
}

/// 一轮同步的结果。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Outcome {
  /// 同步之后云端的版本号（空为 `None`）。
  pub fingerprint: Option<Fingerprint>,
  /// 用云端的值覆盖了本机的 key 数。
  pub pulled: usize,
  /// 与云端合并了的 key 数。
  pub merged: usize,
  /// 本机删掉的 key 数。
  pub removed_local: usize,
  /// 上传了的 key 数。
  pub pushed: usize,
  /// 在云端删掉的 key 数。
  pub removed_remote: usize,
  /// 需要写本机、但自动写入中不做、留到下次打开的 key 数。
  pub deferred: usize,
  /// 设备没能写进本机的 key 数（内容不合格、没有合并规则能处理……，见 [`Applied::Done`]）。
  ///
  /// 它们不记基线，下一轮还会再试一遍；这里给调用方一个数，好让界面说一声，
  /// 而不是每次启动都悄悄重试、用户永远不知道这几条没同步下来。
  pub skipped: usize,
  /// 没能完成的原因；`None` = 这一轮完成了。
  pub problem: Option<Problem>,
}

impl Outcome {
  /// 本机有没有被改写。
  #[must_use]
  pub const fn changed_local(&self) -> bool {
    self.pulled + self.merged + self.removed_local > 0
  }
}

/// 一次要删的 key 多到值得停下来问。
///
/// 浏览器清了站点数据、IndexedDB 被回收时，本机会一下子「少了很多 key」；用户自己一次删这么多几乎不会发生。
/// **不少于** [`SUSPICIOUS_MIN`] 个且超过全部 key 的一半。
#[must_use]
pub fn suspicious(deletions: usize, total: usize) -> bool {
  deletions >= SUSPICIOUS_MIN && deletions * 2 > total
}

/// 见 [`suspicious`]。
pub const SUSPICIOUS_MIN: usize = 5;

/// 一次尝试的结果。
enum Step {
  Done(Outcome),
  /// 这一轮作废，重来。`local_changed`：是因为用户在读快照之后动了数据。
  Retry {
    local_changed: bool,
  },
}

/// 跑一轮增量同步。`base` 是每个 key 的基线，会就地更新；**无论成败调用方都应把它存下来**
/// （中途失败时它记着已经完成的那部分，重复做是幂等的）。
///
/// 一轮可能重来（本机中途被改、云端被别处抢先写）。本机已经被改写的计数（取回 / 合并 / 本机删除）
/// 跨尝试累加：重来的那一轮里这些 key 两边已经一样、不会再被取回，若只数最后一次，
/// 本机明明被改写过，结果却是「没改」，界面就不会提示用户。
///
/// # Errors
///
/// 云端或本机的 I/O 失败。
pub async fn run<C: Cloud, D: Device>(
  cloud: &mut C,
  device: &mut D,
  base: &mut Base,
  opts: Options,
) -> Result<Outcome, Error<C::Error, D::Error>> {
  let mut opts = opts;
  let mut writes = LocalWrites::default();
  for _ in 0..MAX_ATTEMPTS {
    match attempt(cloud, device, base, opts, &mut writes).await {
      Ok(Step::Done(outcome)) => return Ok(writes.add_to(outcome)),
      // 用户动过数据，这台设备就不再是「只有应用默认值的全新设备」：
      // 之后两边都有而不同的 key 不能再无条件以云端为准，否则会盖掉用户刚输入的内容。
      Ok(Step::Retry { local_changed }) => opts.prefer_remote &= !local_changed,
      Err(Error::Cloud(e)) if C::is_stale(&e) => {}
      Err(e) => return Err(e),
    }
  }
  Ok(writes.add_to(Outcome {
    problem: Some(Problem::Busy),
    ..Outcome::default()
  }))
}

/// 已经落到本机的改写数，跨尝试累计（见 [`run`]）。
#[derive(Debug, Default)]
struct LocalWrites {
  pulled: usize,
  merged: usize,
  removed_local: usize,
  /// 没写成的 key（去重：同一个 key 重来几次也只算一个）。
  skipped: BTreeSet<String>,
}

impl LocalWrites {
  fn add_to(self, mut outcome: Outcome) -> Outcome {
    outcome.pulled += self.pulled;
    outcome.merged += self.merged;
    outcome.removed_local += self.removed_local;
    outcome.skipped += self.skipped.len();
    outcome
  }
}

/// 参与同步的清单。
fn scoped(manifest: &Manifest, include_images: bool) -> Manifest {
  manifest
    .iter()
    .filter(|(key, _)| in_scope(key, include_images))
    .map(|(k, d)| (k.clone(), *d))
    .collect()
}

/// 一次 `pull` 最多带多少个 key。
///
/// 服务端的上限是 [`crate::account::SYNC_MAX_KEYS`]（20000）。分批不是为了绕开它，而是让单次请求与
/// 响应都可控：影像多的账号首次同步会一次要几千个 key，一条请求带着全部 key 既慢又可能撞上代理的
/// 请求上限（撞上就是每轮都一样的失败，自己好不了）。
pub const PULL_BATCH_KEYS: usize = 256;

/// 常规 `push` 的分批字节预算（key + 值）。重编号的日志和影像必须整组提交。
/// 服务端整体上限 64 MiB，这里按批留足余量，
/// 让「一个账号总量超限」不再等于「永远同步不了」。
pub const PUSH_BATCH_BYTES: usize = 8 * 1024 * 1024;

/// 常规 `push` 的分批条数预算。
pub const PUSH_BATCH_KEYS: usize = 512;

/// 按 key 数把要取的 key 分批。
fn pull_batches(keys: &[String]) -> impl Iterator<Item = &[String]> {
  keys.chunks(PULL_BATCH_KEYS.max(1))
}

/// 把要上传的改动按字节与条数分批。单条超过字节预算的独占一批：它自己已经是能发出去的最小单位，
/// 丢掉它才是真的不同步。
fn push_batches(changes: &[Change]) -> Vec<&[Change]> {
  let mut out = Vec::new();
  let mut start = 0;
  let mut bytes = 0;
  for (i, change) in changes.iter().enumerate() {
    let size = change.key.len() + change.value.as_ref().map_or(0, String::len);
    let full = i > start && (bytes + size > PUSH_BATCH_BYTES || i - start >= PUSH_BATCH_KEYS);
    if full {
      out.push(&changes[start..i]);
      start = i;
      bytes = 0;
    }
    bytes += size;
  }
  if start < changes.len() {
    out.push(&changes[start..]);
  }
  out
}

fn log_group(key: &str) -> bool {
  key == "logbook" || is_image(key)
}

/// 备份导入允许用完好的日志替换损坏的本机值，自动同步却不能据此推断旧影像的归属。
fn log_ids(raw: &str) -> Option<BTreeSet<u64>> {
  let book: Logbook = serde_json::from_str(raw).ok()?;
  let ids: BTreeSet<_> = book.entries.iter().map(|entry| entry.id).collect();
  (ids.len() == book.entries.len()).then_some(ids)
}

fn images_belong_to(manifest: &Manifest, ids: &BTreeSet<u64>) -> bool {
  manifest
    .keys()
    .filter(|key| is_image(key))
    .all(|key| qsl_image::entry_id_from_key(key).is_some_and(|id| ids.contains(&id)))
}

/// 不同步扫描件也不能把已有扫描件改挂到另一条通联。只核对索引，不读取影像本体。
fn retained_local_images(local: &BTreeMap<String, String>, incoming: &str) -> bool {
  let Some(index) = local.get(qsl_image::INDEX_KEY) else {
    return true;
  };
  let Ok(ids) = serde_json::from_str::<Vec<u64>>(index) else {
    return false;
  };
  let retained = retained_image_ids(local.get("logbook").map(String::as_str), incoming);
  ids.iter().all(|id| retained.contains(id))
}

/// 先在内存里算出整组的目标值；失败时调用方丢弃整组，不能让未搬动的源编号变成删除。
fn prepare_log_merge(
  edits: &mut Edits,
  local: &BTreeMap<String, String>,
  current: &Plan,
  include_images: bool,
) -> Option<()> {
  let incoming = edits.merge.remove("logbook")?;
  let ids = log_ids(&incoming)?;
  let (merged, mapping) =
    merge_logbook_with_ids(local.get("logbook").map(String::as_str), &incoming)?;
  // 不同步影像时不能改云端的编号；多个源指向同一目标也不能确定该留哪一张。
  if mapping.len() != ids.len()
    || mapping.values().collect::<BTreeSet<_>>().len() != ids.len()
    || (!include_images
      && (mapping.iter().any(|(old, new)| old != new) || !retained_local_images(local, &merged)))
  {
    return None;
  }
  let sources: Vec<_> = edits
    .merge
    .keys()
    .filter(|k| is_image(k))
    .cloned()
    .collect();
  let reliable =
    (!sources.is_empty()).then(|| image_ids_for_existing_log(Some(&merged), &incoming));
  for source in sources {
    let value = edits.merge.remove(&source)?;
    let id = qsl_image::entry_id_from_key(&source)?;
    let target = *mapping.get(&id)?;
    if reliable.as_ref()?.get(&id) != Some(&target) || !qsl_image::is_valid_stored_value(&value) {
      return None;
    }
    // 只有编号仍指向同一条通联时，才能沿用原来的逐 key 删除意图。
    if id == target && current.action(&source) == Action::PushDelete {
      continue;
    }
    let key = qsl_image::key_for(target);
    if let Some(existing) = local.get(&key) {
      if existing == &value || (id == target && current.action(&source) != Action::Pull) {
        continue;
      }
      if id != target {
        return None;
      }
    }
    edits.set.insert(key, value);
  }
  edits.remove.retain(|key| {
    !is_image(key)
      || qsl_image::entry_id_from_key(key).is_some_and(|id| mapping.get(&id) == Some(&id))
  });
  edits.set.insert("logbook".into(), merged);
  Some(())
}

fn discard_log_group(edits: &mut Edits) {
  edits.set.retain(|key, _| !log_group(key));
  edits.merge.retain(|key, _| !log_group(key));
  edits.remove.retain(|key| !log_group(key));
}

async fn attempt<C: Cloud, D: Device>(
  cloud: &mut C,
  device: &mut D,
  base: &mut Base,
  opts: Options,
  writes: &mut LocalWrites,
) -> Result<Step, Error<C::Error, D::Error>> {
  // 「云端是空的」要按**未收窄**的清单判断：这次不参与同步的 key（关掉影像同步时的 `qsl-image:*`）
  // 不代表云端什么都没有。用收窄后的清单判断，会让云端只剩影像时基线被清空。
  let (remote_fp, remote, cloud_empty) = match cloud.manifest().await.map_err(Error::Cloud)? {
    Some(m) => {
      let empty = m.keys.is_empty();
      (
        Some(m.fingerprint),
        scoped(&m.keys, opts.include_images),
        empty,
      )
    }
    None => (None, Manifest::new(), true),
  };
  // 云端是空的：不把它当成「云端把所有东西都删了」。基线作废，本机的一律传上去。
  if cloud_empty {
    base.clear();
  }
  let mut out = Outcome {
    fingerprint: remote_fp,
    ..Outcome::default()
  };

  let mut local_map = device.snapshot().await.map_err(Error::Device)?;
  let mut local = manifest_of(&local_map, opts.include_images);
  // 启动前的「全新设备」只看得见 localStorage；权威层独有的存档与日志不是应用默认值。
  let prefer_remote = opts.prefer_remote
    && !local.contains_key(crate::nec_designs::DESIGNS_KEY)
    && !local.contains_key("logbook");
  let mut current = plan(base, &local, &remote, prefer_remote);
  let has_log = local.contains_key("logbook") || remote.contains_key("logbook");
  let log_action = current.action("logbook");
  let mut skip_log = has_log
    && current.iter().any(|(k, _)| log_group(k))
    && (local_map
      .iter()
      .any(|(k, v)| opts.include_images && is_image(k) && !qsl_image::is_valid_stored_value(v))
      || match local_map.get("logbook") {
        Some(raw) => log_ids(raw).is_none_or(|ids| {
          !images_belong_to(&local, &ids)
            || (log_action == Action::Same && !images_belong_to(&remote, &ids))
        }),
        None => local.keys().any(|k| is_image(k)),
      });
  let mut merged_log = false;
  let mut skipped = BTreeSet::new();

  let deletions = current.deletions();
  if suspicious(deletions.len(), local.len().max(remote.len())) {
    out.problem = Some(Problem::SuspiciousDeletions(deletions));
    return Ok(Step::Done(out));
  }
  // ── 把云端的变化落到本机（仅页面刚打开时） ──
  let writes_local = current.writes_local();
  let defer_images = opts.mode == Mode::PushOnly && log_action == Action::Merge;
  if opts.mode == Mode::PushOnly {
    // 自动写入阶段只上传：取回、本机删除、合并都留到下次打开，不打断用户、也不停下来问。
    out.deferred += current
      .keys(|a| matches!(a, Action::Pull | Action::PullDelete | Action::Merge))
      .len();
    if defer_images {
      out.deferred += current
        .keys(|a| matches!(a, Action::Push | Action::PushDelete))
        .iter()
        .filter(|k| is_image(k))
        .count();
    }
  } else if writes_local {
    let logbook_merge = log_action == Action::Merge;
    let mut pull_keys = current.keys(|a| a == Action::Pull);
    let mut merge_keys = current.keys(|a| a == Action::Merge);
    if logbook_merge {
      // 日志要合并/重编号：云端所有影像都取回来，按通联身份映射后一并落盘，不再按旧 key 单独覆盖。
      merge_keys.retain(|k| !is_image(k));
      merge_keys.extend(remote.keys().filter(|k| is_image(k)).cloned());
      pull_keys.retain(|k| !is_image(k));
    }
    let remove = current.keys(|a| a == Action::PullDelete);
    let wanted: Vec<String> = pull_keys.iter().chain(&merge_keys).cloned().collect();
    let mut values = BTreeMap::new();
    for batch in pull_batches(&wanted) {
      values.extend(cloud.pull(batch).await.map_err(Error::Cloud)?);
    }
    // 分批取回的日志和影像必须属于同一版清单。
    if wanted
      .iter()
      .any(|k| values.get(k).map(|v| Digest::of(v)) != remote.get(k).copied())
    {
      return Ok(Step::Retry {
        local_changed: false,
      });
    }
    let mut pick = |keys: &[String]| -> BTreeMap<String, String> {
      keys.iter().filter_map(|k| values.remove_entry(k)).collect()
    };
    let mut edits = Edits {
      set: pick(&pull_keys),
      merge: pick(&merge_keys),
      remove,
    };
    // 手动导入的累加规则不能用于两台共享历史的设备。保留远端原值作为上传前的
    // 临时基线，若上传期间又有别的设备写入，重试只合并从这一版起的增量。
    let mut originals = BTreeMap::new();
    for key in merge_keys.iter().filter(|k| needs_common_base(k)) {
      let Some(incoming) = edits.merge.remove(key) else {
        continue;
      };
      let merged = local_map
        .get(key)
        .and_then(|text| crate::delta::reconcile(key, base, text, &incoming));
      if let Some(text) = merged {
        originals.insert(key.clone(), incoming);
        edits.set.insert(key.clone(), text);
      } else {
        skipped.insert(key.clone());
      }
    }
    if logbook_merge {
      skip_log |=
        prepare_log_merge(&mut edits, &local_map, &current, opts.include_images).is_none();
      merged_log = !skip_log;
    } else if let Some(raw) = edits.set.get("logbook") {
      skip_log |= log_ids(raw).is_none_or(|ids| !images_belong_to(&remote, &ids))
        || (!opts.include_images && !retained_local_images(&local_map, raw));
    }
    if has_log
      && edits
        .set
        .iter()
        .chain(&edits.merge)
        .any(|(key, value)| is_image(key) && !qsl_image::is_valid_stored_value(value))
    {
      skip_log = true;
    }
    if skip_log {
      discard_log_group(&mut edits);
    }
    let expect: Manifest = edits
      .keys()
      .filter_map(|k| local.get(k).map(|d| (k.clone(), *d)))
      .collect();
    if !edits.is_empty() {
      match device.apply(&edits, &expect).await.map_err(Error::Device)? {
        Applied::Done { skipped: keys } => skipped.extend(keys),
        Applied::LocalChanged => {
          return Ok(Step::Retry {
            local_changed: true,
          });
        }
      }
    }
    skip_log |= has_log && skipped.iter().any(|k| log_group(k));
    // 基线：取回来的 key，云端那份是清单里的，本机那份就是刚取回来的文本。合并的 key 也先这么记，
    // 这样合并结果（与取回来的不同）在下面重新对比时就是「本机改了」，会被传上去。
    // 没写成的 key 不记（见 [`Applied::Done`]）。
    let pending = |key: &str| skipped.contains(key) || ((merged_log || skip_log) && log_group(key));
    for (key, text) in edits.set.iter().chain(&edits.merge) {
      if pending(key) {
        continue;
      }
      if let Some(&digest) = remote.get(key) {
        let original = originals.get(key).unwrap_or(text);
        base.insert(key.clone(), Synced::from_text(key, original, digest));
      }
    }
    for key in &edits.remove {
      if !pending(key) {
        base.remove(key);
      }
    }
    let written =
      |keys: &BTreeMap<String, String>| keys.keys().filter(|k| !skipped.contains(*k)).count();
    // 记在跨尝试的计数里，不记在本次的 `out`：这一轮之后还可能因为上传被抢先而整轮重来。
    let resolved = edits
      .set
      .keys()
      .filter(|k| {
        (merged_log && log_group(k) || originals.contains_key(*k)) && !skipped.contains(*k)
      })
      .count();
    writes.pulled += written(&edits.set) - resolved;
    writes.merged += written(&edits.merge) + resolved;
    writes.removed_local += edits
      .remove
      .iter()
      .filter(|k| !skipped.contains(*k))
      .count();
    writes.skipped.extend(skipped.iter().cloned());
    // 本机已经改了、基线也跟着推进了：先存下来，别等整轮（含后面的分批上传）结束。
    device.checkpoint(base);

    // 本机变了，重新读一次再对比：合并的结果要传上去。
    local_map = device.snapshot().await.map_err(Error::Device)?;
    let refreshed = manifest_of(&local_map, opts.include_images);
    if merged_log && !skip_log {
      // 核对落盘后的目标，尤其是派生索引漏掉的影像。旧编号仅在这次规划中视为已取回；
      // 真基线必须等云端整组写入成功才推进，失败重试时仍按原来的通联身份合并。
      // 目标上原本就有的扫描件也必须原样在场，不能只核对新写的几张。
      for (key, value) in edits.set.iter().filter(|(k, _)| log_group(k)) {
        local.insert(key.clone(), Digest::of(value));
      }
      for key in edits.remove.iter().filter(|k| is_image(k)) {
        local.remove(key);
      }
      skip_log = !local
        .iter()
        .filter(|(k, _)| log_group(k))
        .eq(refreshed.iter().filter(|(k, _)| log_group(k)));
      let mut provisional = base.clone();
      provisional.retain(|k, _| !log_group(k));
      for (key, &digest) in remote.iter().filter(|(k, _)| log_group(k)) {
        provisional.insert(
          key.clone(),
          Synced {
            local: digest,
            remote: digest,
            common: None,
          },
        );
      }
      current = plan(&provisional, &refreshed, &remote, false);
    } else {
      current = plan(base, &refreshed, &remote, false);
    }
    local = refreshed;
    let mut deletions = current.deletions();
    deletions.retain(|k| !(skipped.contains(k) || skip_log && log_group(k)));
    if suspicious(deletions.len(), local.len().max(remote.len())) {
      out.problem = Some(Problem::SuspiciousDeletions(deletions));
      return Ok(Step::Done(out));
    }
  }
  if skip_log {
    writes.skipped.insert("logbook".into());
    writes.skipped.extend(
      current
        .iter()
        .filter(|(k, _)| is_image(k))
        .map(|(k, _)| k.to_owned()),
    );
  }

  // ── 把本机的改动传上去 ──
  let held = |key: &str| {
    skipped.contains(key) || (skip_log && log_group(key)) || (defer_images && is_image(key))
  };
  let (group, changes): (Vec<Change>, Vec<Change>) = current
    .iter()
    .filter(|(key, _)| !held(key))
    .filter_map(|(key, action)| match action {
      Action::Push | Action::KeepLocal | Action::PushDelete => Some(Change {
        key: key.to_owned(),
        base: remote.get(key).copied(),
        value: local_map
          .get(key)
          .filter(|_| action != Action::PushDelete)
          .cloned(),
      }),
      _ => None,
    })
    // 本机明明没有这个 key 却要「保留本机」：就是删除。
    .partition(|change| merged_log && log_group(&change.key));
  let mut remote_now = remote.clone();
  // 按批上传：一个账号的改动总量可能超过单次请求的上限，一条请求带全部改动就是「每轮都失败、
  // 自己好不了」。每批各自带着自己那几个 key 的 `base`，服务端仍然逐 key 检查，语义不变。
  // 重编号与影像搬迁不能拆成两次提交；中途断网会让云端旧影像挂在新通联下。
  let atomic = (!group.is_empty()).then_some(group.as_slice());
  for batch in push_batches(&changes).into_iter().chain(atomic) {
    let response = cloud.push(batch.to_vec()).await.map_err(Error::Cloud)?;
    // 回执里的清单是**全量**的（含前面几批），所以后一批覆盖前一批是对的。
    remote_now = scoped(&response.keys, opts.include_images);
    out.fingerprint = Some(response.info.fingerprint);
    for change in batch {
      match &change.value {
        Some(text) => {
          out.pushed += 1;
          if let Some(&digest) = remote_now.get(&change.key) {
            base.insert(
              change.key.clone(),
              Synced::from_text(&change.key, text, digest),
            );
          }
        }
        None => {
          out.removed_remote += 1;
          base.remove(&change.key);
        }
      }
    }
    // 这一批已经在云端生效、基线也记上了：马上存下来。后面的批要是在路上被打断（关页、断网），
    // 前面这些 key 不会在下次启动时因为没有基线而被当成「两边都改了」。
    device.checkpoint(base);
  }

  // ── 两边已经一样的 key：基线对齐到现在；两边都没有的：基线清掉 ──
  for (key, digest) in &local {
    if !held(key) && remote_now.get(key) == Some(digest) {
      base.insert(
        key.clone(),
        Synced::from_snapshot(key, &local_map[key], *digest, *digest),
      );
    }
  }
  let present: BTreeSet<&String> = local.keys().chain(remote_now.keys()).collect();
  // 只清「本轮范围内、两边都已经没有」的 key。范围外的 key（这次没参与同步，例如关掉了影像同步）
  // 这一轮根本没看：删掉它的基线，下次打开时会把「只有云端改了」判成「两边都改了」。
  base.retain(|key, _| held(key) || !in_scope(key, opts.include_images) || present.contains(key));

  Ok(Step::Done(out))
}

#[cfg(test)]
mod tests;
