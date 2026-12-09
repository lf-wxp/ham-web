//! 干扰图鉴的数据与筛选状态：错题本条目 + 已消除集合，两套皮肤共用。
//!
//! 条目来自 `mistake-book`（每道错题一个干扰），已消除只来自 `rpg-bestiary` 的 key 集合
//! （没有题目快照，所以只能计数，不能还原成卡片）。页面不做网络请求、不新增存储 key；
//! 排序与分批口径也沿用现行实现：到期优先、同状态按到期时间升序、每批 [`PAGE`] 条。

use std::collections::BTreeMap;

use ham_web_core::categories::top_of;
use ham_web_core::mistake_book::MistakeRecord;
use ham_web_core::rpg::bestiary_percent;
use leptos::prelude::*;

use crate::debounced::set_if_changed;
use crate::i18n::t;
use crate::study;
use crate::util::now_ms;

/// 每页条数：现代风的页码分页与像素风「显示更多」的批大小共用这一个值。
/// 错题本可能上千条，一页 24 条既能在首屏看到足够多的档案，也不会把页面拉得过长。
pub(super) const PAGE: usize = 24;

/// 没有分类码的题归到这一类。key 用非空哨兵，避免与「全部专题」的空串撞车
/// （见 [`crate::rpg::OTHER_TOPIC`]）。
pub(super) const OTHER: (&str, &str) = (crate::rpg::OTHER_TOPIC, "rpg.topic-other");

/// 错题所属的一级专题 `(key, 名称或词条 key)`。
pub(super) fn topic_of(r: &MistakeRecord) -> (&'static str, &'static str) {
  r.question
    .p_code()
    .and_then(top_of)
    .map_or(OTHER, |t| (t.key, t.name))
}

/// 专题显示名：未分类走词条，其余是 `crates/core` 的中文原文，要挂知识库词典。
///
/// 判断依据是**专题 key**（[`OTHER`] 的哨兵值），不是名字前缀：名字来自数据，
/// 用「以 `rpg.` 开头」猜它是词条，分类一旦改名就会静默把中文原文当词条 key 传进 `t()`。
pub(super) fn topic_text(key: &str, name: &'static str) -> String {
  if key == OTHER.0 {
    t(name)
  } else {
    crate::data::core_text_tracked(name)
  }
}

/// 页面数据与筛选信号（两套皮肤读的是同一份）。
///
/// 改筛选只走 [`BestiaryState::select_topic`]：它在写入专题的同一处把两种分页复位，
/// 页面里不再用 `Effect` 追踪 `filter` 去重置（那样挂载时与每次点击都会多一轮无谓的通知）。
#[derive(Clone)]
pub(super) struct BestiaryState {
  /// 页面进入时的时刻：到期判定只取一次，不假装实时。
  pub now: i64,
  pub alive: usize,
  pub defeated: usize,
  /// 全局到期数，不随专题筛选变化。
  pub due: usize,
  pub percent: u32,
  /// 专题 `(key, 名称或词条 key, 活跃条数)`，按条数降序。
  pub topics: Vec<(&'static str, &'static str, usize)>,
  /// 全量记录（已排序）。读的时候用 `.with_value` 借用，不整本克隆。
  records: StoredValue<Vec<MistakeRecord>>,
  /// 当前专题 key；空串是「全部专题」。只读，写入走 [`BestiaryState::select_topic`]。
  pub filter: RwSignal<String>,
  /// 当前筛选下的总条数：工具条、档案面板与像素风「显示更多」共用这一份，
  /// 不各自再扫一遍全量记录（错题本可能上千条，每次扫描都要查一次分类表）。
  pub total: Memo<usize>,
  /// 像素风「显示更多」的已追加条数；现代风改用页码分页（见 `page`），
  /// 每页条数同样取 [`PAGE`]。
  pub shown: RwSignal<usize>,
  /// 现代风档案面板的当前页（从 1 起）。
  pub page: RwSignal<usize>,
}

/// `topic` 下（空串 = 全部）的记录，保持输入顺序（已按到期优先排好）。
fn matching<'a>(
  all: &'a [MistakeRecord],
  topic: &'a str,
) -> impl Iterator<Item = &'a MistakeRecord> {
  all
    .iter()
    .filter(move |r| topic.is_empty() || topic_of(r).0 == topic)
}

/// `topic`（空串 = 全部）下的记录数。
fn count_matching(all: &[MistakeRecord], topic: &str) -> usize {
  matching(all, topic).count()
}

/// `topic` 下前 `limit` 条（像素风「显示更多」）。
fn head_slice(all: &[MistakeRecord], topic: &str, limit: usize) -> Vec<MistakeRecord> {
  matching(all, topic).take(limit).cloned().collect()
}

/// `topic` 下第 `page` 页（从 1 起）的条目，每页 `size` 条（现代风页码分页）。
fn page_slice(all: &[MistakeRecord], topic: &str, page: usize, size: usize) -> Vec<MistakeRecord> {
  matching(all, topic)
    .skip(page.saturating_sub(1) * size)
    .take(size)
    .cloned()
    .collect()
}

impl BestiaryState {
  /// 读本地错题本与已消除集合，构造页面状态。
  pub(super) fn load() -> Self {
    let now = now_ms();
    let mut records = study::load_book().records.clone();
    // 到期的在前（`false < true`，所以取反），同样到期状态再按到期时间：最该排查的排最上面。
    records.sort_by_key(|r| (!r.is_due(now), r.due_ms));
    let defeated = crate::rpg::load_bestiary().count();
    let due = records.iter().filter(|r| r.is_due(now)).count();
    let alive = records.len();
    let percent = bestiary_percent(defeated, alive);

    let mut counts: BTreeMap<&'static str, (&'static str, usize)> = BTreeMap::new();
    for r in &records {
      let (key, name) = topic_of(r);
      counts.entry(key).or_insert((name, 0)).1 += 1;
    }
    let mut topics: Vec<(&'static str, &'static str, usize)> = counts
      .into_iter()
      .map(|(key, (name, n))| (key, name, n))
      .collect();
    topics.sort_by_key(|&(_, _, n)| std::cmp::Reverse(n));
    let records = StoredValue::new(records);

    let filter = RwSignal::new(String::new());
    let total = Memo::new(move |_| {
      let topic = filter.get();
      records.with_value(|all| count_matching(all, &topic))
    });

    Self {
      now,
      alive,
      defeated,
      due,
      percent,
      topics,
      records,
      filter,
      total,
      shown: RwSignal::new(PAGE),
      page: RwSignal::new(1),
    }
  }

  /// 切换专题，并在同一处把两种分页复位到第一页。
  ///
  /// 复位用 `set_if_changed`：已经在第一页时点专题不该再通知一遍列表。
  pub(super) fn select_topic(&self, key: String) {
    self.filter.set(key);
    set_if_changed(self.shown, PAGE);
    set_if_changed(self.page, 1);
  }

  /// 当前筛选下的条目（最多 `limit` 条）。像素风的「显示更多」用它。
  pub(super) fn matched(&self, topic: &str, limit: usize) -> Vec<MistakeRecord> {
    self.records.with_value(|all| head_slice(all, topic, limit))
  }

  /// 当前筛选下第 `page` 页（从 1 起）的条目，每页 `size` 条。现代风的页码分页用它。
  pub(super) fn matched_page(&self, topic: &str, page: usize, size: usize) -> Vec<MistakeRecord> {
    self
      .records
      .with_value(|all| page_slice(all, topic, page, size))
  }

  /// 当前筛选的专题名（未筛选时是「全部专题」）。
  pub(super) fn filter_label(&self, topic: &str) -> String {
    if topic.is_empty() {
      return t("rpg.topic-all");
    }
    self
      .topics
      .iter()
      .find(|(key, _, _)| *key == topic)
      .map_or_else(|| topic.to_owned(), |(_, name, _)| topic_text(topic, name))
  }
}

#[cfg(test)]
mod tests {
  use std::collections::BTreeSet;

  use ham_web_core::mistake_book::{DAY_MS, DEFAULT_EASE};
  use ham_web_core::question::{Codes, QuestionItem, QuestionType};

  use super::super::modern::entry_of;
  use super::*;

  /// 一道最小可用的错题：`p_code` 决定专题，其余字段只满足结构。
  fn record(key: &str, p_code: Option<&str>, wrong: u32, streak: u8, due_ms: i64) -> MistakeRecord {
    MistakeRecord {
      key: key.to_owned(),
      question: QuestionItem {
        id: Some(key.to_owned()),
        codes: Codes {
          j: None,
          p: p_code.map(ToOwned::to_owned),
        },
        question: "题干".to_owned(),
        options: Vec::new(),
        answer_keys: Vec::new(),
        kind: QuestionType::Single,
        pages: None,
        image_url: None,
        explanation: None,
      },
      my_answer: Vec::new(),
      wrong_count: wrong,
      streak,
      last_wrong_ms: 0,
      due_ms,
      banks: BTreeSet::new(),
      ease: DEFAULT_EASE,
      interval_days: 0.0,
      last_review_ms: 0,
      cause: None,
    }
  }

  /// 三个方向各一条：法规、频率、无分类码。
  fn three() -> Vec<MistakeRecord> {
    vec![
      record("a", Some("1.1.1"), 1, 0, 100),
      record("b", Some("2.1.1"), 1, 0, 0),
      record("c", None, 1, 0, 50),
    ]
  }

  #[test]
  fn topic_of_falls_back_to_other() {
    let rows = three();
    assert_eq!(topic_of(&rows[0]), ("法规", "无线电法规与管理"));
    assert_eq!(topic_of(&rows[2]), OTHER);
  }

  #[test]
  fn count_matching_honours_topic_and_empty_filter() {
    let rows = three();
    assert_eq!(count_matching(&rows, ""), 3);
    assert_eq!(count_matching(&rows, "法规"), 1);
    assert_eq!(count_matching(&rows, OTHER.0), 1);
    assert_eq!(count_matching(&rows, "天线"), 0);
  }

  #[test]
  fn head_slice_keeps_input_order() {
    let rows = three();
    let keys: Vec<String> = head_slice(&rows, "", 2)
      .into_iter()
      .map(|r| r.key)
      .collect();
    assert_eq!(keys, ["a", "b"]);
  }

  #[test]
  fn page_slice_skips_previous_pages() {
    let rows = three();
    let page2 = page_slice(&rows, "", 2, 2);
    assert_eq!(page2.len(), 1);
    assert_eq!(page2[0].key, "c");
    // 第 0 页按第 1 页处理（`saturating_sub`），不会把整表 skip 掉。
    assert_eq!(page_slice(&rows, "", 0, 2).len(), 2);
    assert!(page_slice(&rows, "", 9, 2).is_empty());
  }

  #[test]
  fn page_slice_applies_topic_before_paging() {
    let rows = three();
    assert_eq!(page_slice(&rows, "法规", 1, 24)[0].key, "a");
    assert!(page_slice(&rows, "法规", 2, 24).is_empty());
  }

  #[test]
  fn entry_of_derives_remaining_hits_and_days() {
    let now = 1_000_000_000_000;
    let future = entry_of(&record("a", Some("1.1.1"), 1, 1, now + DAY_MS), now);
    assert_eq!(future.target, 3);
    assert_eq!(future.left, 2);
    assert!(!future.due);
    assert_eq!(future.days, 1);
    assert_eq!(future.topic_key, "法规");
    // 测试数据没有 J 码：档案行显示 `—`，不伪造题号。
    assert_eq!(future.code, None);

    let expired = entry_of(&record("b", None, 5, 9, now - 1), now);
    assert_eq!(expired.target, 5);
    // `streak` 超过目标时夹到 0，强度条不会被算成负数。
    assert_eq!(expired.left, 0);
    assert!(expired.due);
    assert_eq!(expired.days, 0);
    assert_eq!(expired.topic_key, OTHER.0);
  }
}
