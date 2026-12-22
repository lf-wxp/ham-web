//! 题库数据加载：配置文件、题库 JSON、版本可用性状态（带内存缓存）。

use std::cell::{Cell, RefCell};
use std::collections::{BTreeMap, HashMap};
use std::fmt;
use std::rc::Rc;
use std::sync::{Arc, OnceLock};

use ham_web_core::data_status::{ApiOrigin, is_snapshot_fresh, sanitize_snapshot_time};
use ham_web_core::exam_review::ReviewItem;
use ham_web_core::explanation_index::ExplanationIndex;
use ham_web_core::glossary::{GLOSSARY_FILES, Glossary};
use ham_web_core::provenance::{self, Provenance};
use ham_web_core::{Bank, BankConfig, QuestionItem, QuestionSearchEntry, QuestionVersion};
use leptos::prelude::{
  ArcRwSignal, Get, ReadSignal, RwSignal, Set, Signal, Track, Update, With, WithUntracked,
};
use leptos::task::spawn_local;
use wasm_bindgen::{JsCast, JsValue};
use wasm_bindgen_futures::JsFuture;
use web_sys::{Request, RequestCache, RequestInit, Response};

use crate::i18n::tf;
use crate::util::{js_error_message, now_ms, window};

/// 数据加载错误。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum AppError {
  /// 网络或 HTTP 状态错误。
  Network(String),
  /// 数据格式错误。
  Validation(String),
}

impl fmt::Display for AppError {
  fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
    match self {
      Self::Network(m) | Self::Validation(m) => f.write_str(m),
    }
  }
}

impl std::error::Error for AppError {}

/// 共享题库数据。
pub type Questions = Arc<Vec<QuestionItem>>;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum CacheMode {
  /// 优先使用 HTTP 缓存。
  ForceCache,
  /// 强制向服务器验证，并附带时间戳参数。
  NoCache,
  /// 浏览器默认缓存策略（遵循服务端缓存头，可被 Service Worker 预缓存命中）。
  Default,
}

async fn fetch_text(url: &str, mode: CacheMode) -> Result<String, AppError> {
  let init = RequestInit::new();
  let final_url = match mode {
    CacheMode::Default => url.to_owned(),
    CacheMode::ForceCache => {
      init.set_cache(RequestCache::ForceCache);
      url.to_owned()
    }
    CacheMode::NoCache => {
      init.set_cache(RequestCache::NoCache);
      let headers = web_sys::Headers::new().map_err(|e| AppError::Network(js_error_message(&e)))?;
      let _ = headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
      let _ = headers.set("Pragma", "no-cache");
      init.set_headers(&headers);
      let sep = if url.contains('?') { '&' } else { '?' };
      format!("{url}{sep}t={}", now_ms())
    }
  };
  let request = Request::new_with_str_and_init(&final_url, &init)
    .map_err(|e| AppError::Network(js_error_message(&e)))?;
  let resp: Response = JsFuture::from(window().fetch_with_request(&request))
    .await
    .map_err(|e| AppError::Network(js_error_message(&e)))?
    .unchecked_into();
  if !resp.ok() {
    return Err(AppError::Network(format!(
      "HTTP {} {}",
      resp.status(),
      resp.status_text()
    )));
  }
  let text = JsFuture::from(
    resp
      .text()
      .map_err(|e| AppError::Network(js_error_message(&e)))?,
  )
  .await
  .map_err(|e| AppError::Network(js_error_message(&e)))?;
  Ok(text.as_string().unwrap_or_default())
}

/// API 离线缓存：实时数据页在离线时回退到「最后一次成功拉取」的数据，而非硬降级为
/// 「数据暂不可用」（来源如何对外提示见 `page_api_status`）。缓存以响应原文（text）存储、
/// 以 URL 为 key，避免与各接口的解析类型耦合。
const API_CACHE_PREFIX: &str = "api-cache:";
/// 单条缓存最大 UTF-16 单元数（约 512 KB），超过不缓存，避免挤占 localStorage 配额。
const API_CACHE_MAX_UNITS: usize = 512 * 1024;

/// 一条 API 缓存：`{ ts: 写入时间戳(ms), text: 响应原文 }`。
#[derive(serde::Serialize, serde::Deserialize)]
struct ApiCacheEntry {
  ts: i64,
  text: String,
}

fn api_cache_key(url: &str) -> String {
  format!("{API_CACHE_PREFIX}{url}")
}

/// 成功拉取后把响应原文写入缓存（静默：配额满时不打扰用户）。
fn api_cache_put(url: &str, text: &str) {
  if text.is_empty() || text.encode_utf16().count() > API_CACHE_MAX_UNITS {
    return;
  }
  let entry = ApiCacheEntry {
    ts: now_ms(),
    text: text.to_owned(),
  };
  crate::util::storage::set_json_silent(&api_cache_key(url), &entry);
}

/// 读取仍处于有效期内的缓存响应原文与写入时间；时间与 TTL 的口径来自 core。
/// 时间戳损坏（localStorage 被改写）的条目按「没有缓存」处理，不拿一个不可信的时间去对用户说话。
fn api_cache_get(url: &str) -> Option<(String, i64)> {
  let entry = crate::util::storage::get_json::<ApiCacheEntry>(&api_cache_key(url))?;
  let now = now_ms();
  let cached_at_ms = sanitize_snapshot_time(entry.ts, now)?;
  if !is_snapshot_fresh(cached_at_ms, now) {
    return None;
  }
  Some((entry.text, cached_at_ms))
}

/// 当前这一页各接口的来源。只存「此刻所在页」的结果：路由一变就整体清空
/// （见 [`reset_page_api_status`]），换页后旧页的失败不会串到新页的提示里。
#[derive(Clone, Default)]
pub struct PageApiStatus {
  pub origins: BTreeMap<String, ApiOrigin>,
}

thread_local! {
  /// 用 Arc 版信号，不依附任何组件的生命周期（页头会重建，状态不能跟着丢）。
  static PAGE_API_STATUS: ArcRwSignal<PageApiStatus> = ArcRwSignal::new(PageApiStatus::default());
}

/// 当前页的实时数据状态，供页头的统一提示订阅。
#[must_use]
pub fn page_api_status() -> ArcRwSignal<PageApiStatus> {
  PAGE_API_STATUS.with(Clone::clone)
}

fn current_path() -> String {
  window().location().pathname().unwrap_or_default()
}

/// 路由切换时调用：丢掉上一页的来源记录。
///
/// 只靠「记录时比对路径」不够：A → B（B 没有实时请求）→ A 时，A 的旧失败仍在表里，
/// 页头会在新请求回来之前先闪一下过期的提示。
pub fn reset_page_api_status() {
  let status = page_api_status();
  if status.with_untracked(|s| !s.origins.is_empty()) {
    status.set(PageApiStatus::default());
  }
}

/// 一次取数的结果要不要计入「本页实时数据状态」。
#[derive(Clone, Copy, PartialEq, Eq)]
enum Report {
  /// 页面主动取的数据：计入页头提示。
  Page,
  /// 后台任务（定时提醒等）取的数据：与用户此刻看的页面无关，不得影响页头提示。
  Silent,
}

/// 记录一次接口请求的来源。只记同源 `/api/*` 里的数据接口：题库、语言包、跨源 NOAA
/// 降级都走同一个取数函数，把它们算进来会让静态页面也弹出「实时数据不可用」；
/// 推送与账号是配置 / 同步接口，某一页订阅失败也不代表这一页的实时数据没了。
///
/// `origin_path` 是**发起请求时**所在的页面：响应回来时用户可能已经切走，
/// 这时结果属于旧页，直接丢弃，否则 A 页的慢请求失败会记到 B 页头上。
fn record_api_origin(report: Report, origin_path: &str, url: &str, origin: ApiOrigin) {
  if report == Report::Silent
    || !url.starts_with("/api/")
    || url.starts_with("/api/push/")
    || url.starts_with("/api/account/")
    || origin_path != current_path()
  {
    return;
  }
  page_api_status().update(|status| {
    status.origins.insert(url.to_owned(), origin);
  });
}

/// 把快照时间戳写成本地时间「YYYY-MM-DD HH:MM」。不用 `Intl`：切语言时同一条提示的
/// 时间格式不该跟着变，用户要能拿它和自己的最后一次联网时间对上。
#[must_use]
pub fn format_snapshot_time(cached_at_ms: i64) -> String {
  let date = js_sys::Date::new(&JsValue::from_f64(cached_at_ms as f64));
  format!(
    "{:04}-{:02}-{:02} {:02}:{:02}",
    date.get_full_year() as i64,
    date.get_month() as i64 + 1,
    date.get_date() as i64,
    date.get_hours() as i64,
    date.get_minutes() as i64,
  )
}

fn parse_json<T: serde::de::DeserializeOwned>(text: &str) -> Result<T, AppError> {
  serde_json::from_str(text)
    .map_err(|e| AppError::Validation(tf("common.error-invalid-json", &[&e.to_string()])))
}

/// 一般接口的取数超时。
const FETCH_TIMEOUT_MS: i32 = 5_000;
/// 慢接口的取数超时（见 [`fetch_external_json_slow`]）。
const SLOW_FETCH_TIMEOUT_MS: i32 = 20_000;

/// 拉取外部 JSON（带 5 秒超时）；成功时写离线缓存，失败时回退到上次缓存。
///
/// 5 秒对大多数接口够用；卫星类接口见 [`fetch_external_json_slow`]。
pub async fn fetch_external_json<T: serde::de::DeserializeOwned>(url: &str) -> Result<T, AppError> {
  fetch_external_json_within(url, FETCH_TIMEOUT_MS, Report::Page).await
}

/// 同上，但超时放宽到 20 秒，给「服务端要等上游」的接口用。
///
/// `/api/passes` 与 `/api/sat-track` 在 TLE 缓存冷启动时要等 Celestrak（服务端侧的
/// 端到端预算是 15 s，见 `crates/server/src/util.rs`），之后还要跑 SGP4。前端若沿用
/// 5 秒，会在服务端其实会成功的情况下先放弃，用户看到「加载失败」。
pub async fn fetch_external_json_slow<T: serde::de::DeserializeOwned>(
  url: &str,
) -> Result<T, AppError> {
  fetch_external_json_within(url, SLOW_FETCH_TIMEOUT_MS, Report::Page).await
}

/// 后台任务专用（放宽超时）：同样读写离线缓存，但结果不计入页头的「实时数据状态」。
///
/// 全局的过境提醒每隔几分钟就会取一次 `/api/passes`，离线时它必然失败；若计入页头提示，
/// 用户站在 `/tools` 这类纯静态页上也会看到「实时数据暂不可用」。
pub async fn fetch_external_json_background<T: serde::de::DeserializeOwned>(
  url: &str,
) -> Result<T, AppError> {
  fetch_external_json_within(url, SLOW_FETCH_TIMEOUT_MS, Report::Silent).await
}

/// 电台写入依赖的轨迹必须重新取数，不允许静默使用本机离线缓存。
///
/// live 模式只是「不读写离线缓存」，来源仍记入页头提示：这类接口（KP 预报、卫星轨迹）
/// 属于本页实时数据，失败时若不算进来，页头会把「这一块空了」误报成「全部实时」。
/// 非 `/api/*` 的 URL 由 [`record_api_origin`] 的过滤挡掉，行为与缓存路径一致。
pub async fn fetch_external_json_live<T: serde::de::DeserializeOwned>(
  url: &str,
) -> Result<T, AppError> {
  // 发起时就记下所在页面，见 `record_api_origin`。
  let origin_path = current_path();
  let record = |origin| record_api_origin(Report::Page, &origin_path, url, origin);
  match fetch_text_with_timeout(url, SLOW_FETCH_TIMEOUT_MS).await {
    Ok(text) => match parse_json(&text) {
      Ok(data) => {
        record(ApiOrigin::Live);
        Ok(data)
      }
      Err(err) => {
        record(ApiOrigin::Unavailable);
        Err(err)
      }
    },
    Err(net_err) => {
      record(ApiOrigin::Unavailable);
      Err(net_err)
    }
  }
}

async fn fetch_external_json_within<T: serde::de::DeserializeOwned>(
  url: &str,
  timeout_ms: i32,
  report: Report,
) -> Result<T, AppError> {
  // 发起时就记下所在页面，见 `record_api_origin`。
  let origin_path = current_path();
  // 来源记进全局状态而不是塞进返回值：页头订阅的是全局状态，逐页透传会漏掉没改的页面。
  let record = |origin| record_api_origin(report, &origin_path, url, origin);
  match fetch_text_with_timeout(url, timeout_ms).await {
    Ok(text) => match parse_json(&text) {
      Ok(data) => {
        // 解析成功才写缓存：200 但内容不对（网关错误页、字段变更）不能顶掉上一份可用快照，
        // 否则页头承诺的「离线快照」下次根本读不出来。
        api_cache_put(url, &text);
        record(ApiOrigin::Live);
        Ok(data)
      }
      Err(err) => {
        record(ApiOrigin::Unavailable);
        Err(err)
      }
    },
    Err(net_err) => {
      // 网络失败：回退到有效期内的缓存；缓存缺失或格式不兼容时维持原始错误。
      if let Some((text, cached_at_ms)) = api_cache_get(url)
        && let Ok(data) = parse_json(&text)
      {
        record(ApiOrigin::Snapshot { cached_at_ms });
        return Ok(data);
      }
      record(ApiOrigin::Unavailable);
      Err(net_err)
    }
  }
}

/// 拉取二进制资源（紧凑编码的几何数据，如 `dxcc-entities.bin`）。
pub async fn fetch_bytes(url: &str) -> Result<Vec<u8>, AppError> {
  let init = RequestInit::new();
  let request = Request::new_with_str_and_init(url, &init)
    .map_err(|e| AppError::Network(js_error_message(&e)))?;
  let resp: Response = JsFuture::from(window().fetch_with_request(&request))
    .await
    .map_err(|e| AppError::Network(js_error_message(&e)))?
    .unchecked_into();
  if !resp.ok() {
    return Err(AppError::Network(tf(
      "common.error-http-status",
      &[&resp.status().to_string()],
    )));
  }
  let buf = JsFuture::from(
    resp
      .array_buffer()
      .map_err(|e| AppError::Network(js_error_message(&e)))?,
  )
  .await
  .map_err(|e| AppError::Network(js_error_message(&e)))?;
  Ok(js_sys::Uint8Array::new(&buf).to_vec())
}

/// 一份「拉取 + 解码」型二进制资源的加载状态。
///
/// 用一个枚举而不是 `loading` / `failed` 两个布尔：两个布尔能凑出「正在加载且已失败」这种
/// 不存在的组合，视图里还得记住先判哪个。
#[derive(Debug, Clone, PartialEq)]
pub enum LoadState<T> {
  /// 请求还没回来。
  Loading,
  /// 拉到了并解码成功。
  Ready(T),
  /// 网络失败、HTTP 非 2xx，或字节无法按格式解码（不区分原因：页面只需要「失败」一档文案）。
  Failed,
}

impl<T: Clone + Default> LoadState<T> {
  /// 就绪的值；还在加载或失败时给 `T::default()`（空几何），供只接受 `Signal<T>` 的下游组件用。
  /// 下游只在就绪分支里渲染，所以这个默认值从不会被画出来。
  #[must_use]
  pub fn ready_or_default(&self) -> T {
    match self {
      Self::Ready(v) => v.clone(),
      Self::Loading | Self::Failed => T::default(),
    }
  }
}

/// 把 `ReadSignal<LoadState<T>>` 变成下游要的 `Signal<T>`。
///
/// 地图几何一律以 `Arc` 分发（见 [`load_binary`]），这里每读一次只是加一次引用计数 ——
/// 此前每读一次都把全部几何深拷贝一份，地图平铺三份、每份叠加层读两三次，进一次地图页就是十几份拷贝。
pub fn ready_signal<T>(
  load: leptos::prelude::ReadSignal<LoadState<T>>,
) -> leptos::prelude::Signal<T>
where
  T: Clone + Default + Send + Sync + 'static,
{
  use leptos::prelude::*;
  Signal::derive(move || load.with(LoadState::ready_or_default))
}

thread_local! {
  /// [`load_binary`] 的会话缓存：地址 → 解码结果（`Arc<T>`，按类型擦除存放）。
  static BINARY: RefCell<HashMap<&'static str, Rc<dyn std::any::Any>>> = RefCell::new(HashMap::new());
}

/// [`load_binary_with_retry`] 的结果：状态信号 + 失败后的重试回调。
pub struct BinaryLoad<T> {
  /// 当前加载状态；就绪值是共享的 `Arc<T>`。
  pub state: leptos::prelude::ReadSignal<LoadState<Arc<T>>>,
  /// 失败后重新拉取并解码；加载进行中重复触发不会并发第二次。
  pub retry: leptos::prelude::Callback<()>,
}

fn cached_binary<T: 'static>(url: &str) -> Option<Arc<T>> {
  BINARY.with_borrow(|m| m.get(url)?.downcast_ref::<Arc<T>>().cloned())
}

/// 初次加载和重试共用同一条路径。同步查缓存、登记在途请求，避免两个组件同时挂载时重复拉取。
fn start_binary_load<T: Send + Sync + 'static>(
  url: &'static str,
  decode: impl FnOnce(&[u8]) -> Option<T> + 'static,
  set_state: leptos::prelude::WriteSignal<LoadState<Arc<T>>>,
) {
  let deliver = move |result: Option<Arc<T>>| {
    // 请求回来前组件可能已经卸载，`try_set` 会丢弃这次交付。
    let _ = set_state.try_set(result.map_or(LoadState::Failed, LoadState::Ready));
  };
  if let Some(hit) = cached_binary(url) {
    crate::after_paint::after_next_paint(move || deliver(Some(hit)));
    return;
  }
  if let Some(pending) = Inflight::pending(url) {
    // 只跟随这一轮的结果；失败时等待者也进入失败态，不逐个接手重试。
    spawn_local(async move {
      let _ = JsFuture::from(pending).await;
      deliver(cached_binary(url));
    });
    return;
  }
  let inflight = Inflight::register(url);
  spawn_local(async move {
    let result = fetch_bytes(url)
      .await
      .ok()
      .and_then(|bytes| decode(&bytes))
      .map(Arc::new);
    if let Some(value) = &result {
      BINARY.with_borrow_mut(|m| {
        m.insert(url, Rc::new(Arc::clone(value)));
      });
    }
    drop(inflight);
    deliver(result);
  });
}

/// 拉取 `url` 并用 `decode` 解码，返回随结果更新的 [`LoadState`]（就绪值是共享的 `Arc<T>`）。
///
/// 供「几何二进制」类地图组件共用（`dxcc-entities.bin`、`cn-provinces.bin`）：它们的差别只有
/// 地址、解码函数与失败时的文案，视图与文案仍由调用方决定。必须在组件体里调用（信号归属于
/// 当前组件，组件销毁后结果会被丢弃而不是写入已失效的信号）。
///
/// 同一地址应使用同一解码器：并发调用共用一次请求与解码，成功结果在本次会话内缓存。
/// 缓存命中时也**等新页面第一帧画出来**才交付
/// （`after_paint`）：地图是一整片 SVG（世界地图上千个多边形），在换页那个任务里同步建完，
/// 点下链接到新页面出现就要多等这一整片的时间。
pub fn load_binary<T, F>(
  url: &'static str,
  decode: F,
) -> leptos::prelude::ReadSignal<LoadState<Arc<T>>>
where
  T: Send + Sync + 'static,
  F: FnOnce(&[u8]) -> Option<T> + 'static,
{
  let (state, set_state) = leptos::prelude::signal(LoadState::Loading);
  start_binary_load(url, decode, set_state);
  state
}

/// [`load_binary`] 的可重试版本（现代风分区地图的「加载失败 → 重试」用）。
///
/// 与 [`load_binary`] 共用会话缓存与「首帧后再交付」的口径；区别是解码函数要能重复调用，
/// 并返回一个重试回调：失败后点重试先把状态切回加载中，再重新拉取。
pub fn load_binary_with_retry<T, F>(url: &'static str, decode: F) -> BinaryLoad<T>
where
  T: Send + Sync + 'static,
  F: Fn(&[u8]) -> Option<T> + Send + Sync + 'static,
{
  use leptos::prelude::*;

  let (state, set_state) = signal(LoadState::Loading);
  let decode = Arc::new(decode);
  let start = move || {
    let decode = Arc::clone(&decode);
    start_binary_load(url, move |bytes| decode(bytes), set_state);
  };
  start();
  let retry = Callback::new(move |()| {
    // 只允许一次 Failed → Loading；连点、已就绪或组件已卸载都不再发请求。
    let changed = set_state.try_maybe_update(|current| {
      let failed = matches!(current, LoadState::Failed);
      if failed {
        *current = LoadState::Loading;
      }
      (failed, failed)
    });
    if changed == Some(true) {
      start();
    }
  });
  BinaryLoad { state, retry }
}

/// 持有 `setTimeout` 句柄，析构时清除，避免超时定时器在请求提前结束后空转。
struct ClearTimeout(i32);

impl Drop for ClearTimeout {
  fn drop(&mut self) {
    if self.0 != 0 {
      window().clear_timeout_with_handle(self.0);
    }
  }
}

/// 请求超时守卫：到点就 `abort()` 对应的 `fetch`，守卫析构时清掉定时器。
///
/// 守卫要活到响应体读完为止（超时覆盖整个请求，而不只是拿到响应头）：把它绑定到局部变量，
/// 别用 `_` 丢掉。自定义远端同步（`crate::remote_sync`）也用它，两处不再各写一份。
pub(crate) struct AbortTimeout {
  controller: web_sys::AbortController,
  _clear: ClearTimeout,
}

impl AbortTimeout {
  /// 开始计时。
  pub(crate) fn start(timeout_ms: i32) -> Result<Self, wasm_bindgen::JsValue> {
    let controller = web_sys::AbortController::new()?;
    let c = controller.clone();
    let timer = wasm_bindgen::closure::Closure::once_into_js(move || c.abort());
    let timer_id = window()
      .set_timeout_with_callback_and_timeout_and_arguments_0(
        timer.as_ref().unchecked_ref(),
        timeout_ms,
      )
      .unwrap_or(0);
    Ok(Self {
      controller,
      _clear: ClearTimeout(timer_id),
    })
  }

  /// 交给 `RequestInit::set_signal` 的信号。
  pub(crate) fn signal(&self) -> web_sys::AbortSignal {
    self.controller.signal()
  }
}

/// 拉取文本，`timeout_ms` 毫秒超时（通过 `AbortController` 中断）。
///
/// 同源资源（如运行时语言包）也走这里：挂载前会同步等它返回，没有超时就会一直卡在启动页。
pub(crate) async fn fetch_text_with_timeout(
  url: &str,
  timeout_ms: i32,
) -> Result<String, AppError> {
  use wasm_bindgen_futures::JsFuture;

  let init = RequestInit::new();
  let timeout =
    AbortTimeout::start(timeout_ms).map_err(|e| AppError::Network(js_error_message(&e)))?;
  init.set_signal(Some(&timeout.signal()));

  let request = Request::new_with_str_and_init(url, &init)
    .map_err(|e| AppError::Network(js_error_message(&e)))?;
  let resp: Response = JsFuture::from(window().fetch_with_request(&request))
    .await
    .map_err(|e| AppError::Network(js_error_message(&e)))?
    .unchecked_into();
  if !resp.ok() {
    return Err(AppError::Network(tf(
      "common.error-http-status",
      &[&resp.status().to_string()],
    )));
  }
  let text = JsFuture::from(
    resp
      .text()
      .map_err(|e| AppError::Network(js_error_message(&e)))?,
  )
  .await
  .map_err(|e| AppError::Network(js_error_message(&e)))?;
  Ok(text.as_string().unwrap_or_default())
}

/// 版本可用性状态。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct VersionStatus {
  pub version_id: String,
  pub is_available: bool,
  pub available_banks: Vec<Bank>,
  pub last_checked: i64,
  pub error: Option<String>,
}

/// 可用版本缓存 1 分钟。
const CACHE_DURATION: i64 = 60 * 1000;
/// 不可用版本缓存 10 秒。
const SHORT_CACHE_DURATION: i64 = 10 * 1000;

#[derive(Default)]
struct Cache {
  config: Option<Rc<BankConfig>>,
  questions: HashMap<String, Questions>,
  /// 题库、知识库词典和地图几何按地址合并在途请求，各自保留缓存与重试策略。
  inflight: HashMap<String, js_sys::Promise>,
  status: HashMap<String, VersionStatus>,
}

thread_local! {
  static CACHE: RefCell<Cache> = RefCell::new(Cache::default());
}

/// 加载题库配置；`force` 时绕过缓存。配置版本号变化会清空题库与状态缓存。
pub async fn load_config(force: bool) -> Result<Rc<BankConfig>, AppError> {
  if !force && let Some(cfg) = CACHE.with_borrow(|c| c.config.clone()) {
    return Ok(cfg);
  }
  let text = fetch_text("/questions/config.json", CacheMode::NoCache)
    .await
    .map_err(|e| AppError::Network(tf("common.error-load-bank-config", &[&e.to_string()])))?;
  let cfg: BankConfig = serde_json::from_str(&text)
    .map_err(|e| AppError::Validation(tf("common.error-invalid-bank-config", &[&e.to_string()])))?;
  let cfg = Rc::new(cfg);
  CACHE.with_borrow_mut(|c| {
    if c
      .config
      .as_ref()
      .is_some_and(|old| old.version != cfg.version)
    {
      c.questions.clear();
      c.status.clear();
    }
    c.config = Some(cfg.clone());
  });
  Ok(cfg)
}

/// 全部版本（按更新时间倒序）。
pub async fn all_versions(force: bool) -> Result<Vec<QuestionVersion>, AppError> {
  Ok(load_config(force).await?.sorted_versions())
}

/// 解析题库 JSON 地址；未指定或版本不存在时回退到 `/questions/{bank}.json`。
pub async fn resolve_url(version: Option<&str>, bank: Bank) -> String {
  let Some(version) = version else {
    return bank.default_url();
  };
  match load_config(false).await {
    Ok(cfg) => cfg
      .version(version)
      .map_or_else(|| bank.default_url(), |v| v.resolve_url(bank)),
    Err(_) => bank.default_url(),
  }
}

/// 拉取并解析一份题库，结果进缓存。
///
/// 同一地址同时只拉一次：空闲预热（`bank_updates::prewarm`）还没完成时用户就进了练习页，
/// 页面不该再下载、再解析一遍（解析在手机上几十到上百毫秒，正好落在用户等新页面的时候）。
/// 后来者等先来者完成后读缓存；先来者失败了，后来者逐个接手再试一次。
async fn load_url(url: &str) -> Result<Questions, AppError> {
  if let Some(hit) = CACHE.with_borrow(|c| c.questions.get(url).cloned()) {
    return Ok(hit);
  }
  Inflight::wait_cleared(url).await;
  if let Some(hit) = CACHE.with_borrow(|c| c.questions.get(url).cloned()) {
    return Ok(hit);
  }
  // 守卫活到这个函数结束（含 `await` 之间被丢弃的情形）：见 [`Inflight`]。
  let _inflight = Inflight::register(url);
  fetch_and_parse(url).await
}

/// 「这个地址正在下载 / 解析」的登记，离开作用域时撤销并唤醒等它的人。
///
/// 用 `Drop` 而不是在 `await` 之后手写清理：调用方的 Future 若在 `await` 中途被丢弃（页面卸载、
/// 上层任务被取消），手写的清理那几行根本不会执行——条目留在表里，后来者等着一个永远不会
/// resolve 的 `Promise`，这份题库从此打不开。
struct Inflight {
  url: String,
  resolve: Option<js_sys::Function>,
}

impl Inflight {
  fn pending(url: &str) -> Option<js_sys::Promise> {
    CACHE.with_borrow(|c| c.inflight.get(url).cloned())
  }

  /// 等同一地址的在途请求全部离开登记表；期间若又有调用方接手，会继续等它。
  ///
  /// 返回时该地址暂时无人拉取，由调用方检查缓存 / 状态后决定是否 [`Inflight::register`]。
  /// 用循环等待而不是只等一次：先来者失败时多个等待者会依次接手，不会挤在同一个微任务里
  /// 同时登记、重复下载。
  async fn wait_cleared(url: &str) {
    while let Some(pending) = Self::pending(url) {
      let _ = JsFuture::from(pending).await;
    }
  }

  fn register(url: &str) -> Self {
    let mut resolve = None;
    let done = js_sys::Promise::new(&mut |res, _rej| resolve = Some(res));
    CACHE.with_borrow_mut(|c| c.inflight.insert(url.to_owned(), done));
    Self {
      url: url.to_owned(),
      resolve,
    }
  }
}

impl Drop for Inflight {
  fn drop(&mut self) {
    // `try_with_borrow_mut`：线程退出、缓存已销毁时不要在析构里再 panic。
    let _ = CACHE.try_with(|c| {
      if let Ok(mut c) = c.try_borrow_mut() {
        c.inflight.remove(&self.url);
      }
    });
    if let Some(resolve) = self.resolve.take() {
      let _ = resolve.call0(&wasm_bindgen::JsValue::NULL);
    }
  }
}

async fn fetch_and_parse(url: &str) -> Result<Questions, AppError> {
  let text = fetch_text(url, CacheMode::ForceCache)
    .await
    .map_err(|e| AppError::Network(tf("common.error-load-questions", &[&e.to_string()])))?;
  let data: Vec<QuestionItem> = serde_json::from_str(&text)
    .map_err(|e| AppError::Validation(tf("common.error-invalid-questions", &[&e.to_string()])))?;
  let data = Arc::new(data);
  CACHE.with_borrow_mut(|c| c.questions.insert(url.to_owned(), data.clone()));
  Ok(data)
}

/// 加载某版本的题库；`strict` 时空题库视为错误。
pub async fn load_bank(
  version: Option<&str>,
  bank: Bank,
  strict: bool,
) -> Result<Questions, AppError> {
  let url = resolve_url(version, bank).await;
  let rev = load_config(false)
    .await
    .ok()
    .and_then(|cfg| cfg.rev_of(&url).map(str::to_owned));
  let fetch_url = rev
    .as_ref()
    .map_or_else(|| url.clone(), |r| format!("{url}?v={r}"));
  let fresh = CACHE.with_borrow(|c| !c.questions.contains_key(&fetch_url));
  let data = load_url(&fetch_url).await?;
  if fresh && url == bank.default_url() {
    crate::bank_updates::observe(bank, rev.as_deref().unwrap_or_default(), &data);
  }
  if strict && data.is_empty() {
    return Err(AppError::Validation(format!(
      "Questions for bank {bank} (version {}) empty",
      version.unwrap_or("default")
    )));
  }
  Ok(data)
}

/// 题库是否可用（存在且非空）。
pub async fn bank_available(version: Option<&str>, bank: Bank) -> bool {
  load_bank(version, bank, true).await.is_ok()
}

thread_local! {
  /// [`bank_question_keys`] 的缓存：（题库数据，它的题目 key 集合）。题库重新加载就是另一个 `Arc`。
  static BANK_KEYS: RefCell<Vec<(Questions, Rc<std::collections::HashSet<String>>)>> =
    const { RefCell::new(Vec::new()) };
}

/// 一份题库的题目 key 集合（会话内缓存，供「题库覆盖率」用）。
///
/// 算 key 要对每道题做一次内容指纹：进度页、成就页、备考计划卡每次挂载都要对三个题库各算一遍，
/// 约 3500 次指纹。题库数据不变（同一个 `Arc`）就复用上次的结果。
pub fn bank_question_keys(qs: &Questions) -> Rc<std::collections::HashSet<String>> {
  if let Some(hit) = BANK_KEYS.with_borrow(|c| {
    c.iter()
      .find(|(src, _)| Arc::ptr_eq(src, qs))
      .map(|(_, keys)| Rc::clone(keys))
  }) {
    return hit;
  }
  let keys = Rc::new(ham_web_core::mistake_book::question_keys(qs.iter()));
  BANK_KEYS.with_borrow_mut(|c| {
    // 只留最近几份：换了题库版本后旧版本的集合就没人用了。
    if c.len() >= 6 {
      c.remove(0);
    }
    c.push((Arc::clone(qs), Rc::clone(&keys)));
  });
  keys
}

thread_local! {
  /// [`all_banks_merged`] 的结果，连同合并时用的三份题库数据。
  /// 拿着原数据（而不是只记地址）比对：只记地址的话，旧数据释放后新数据可能分到同一个地址，误判为命中。
  static MERGED: RefCell<Option<(Vec<Option<Questions>>, Questions)>> = const { RefCell::new(None) };
}

/// 两组题库数据是否是同一批（逐个 `Arc::ptr_eq`）。
pub(crate) fn same_banks(a: &[Option<Questions>], b: &[Option<Questions>]) -> bool {
  a.len() == b.len()
    && a.iter().zip(b).all(|(x, y)| match (x, y) {
      (Some(x), Some(y)) => Arc::ptr_eq(x, y),
      (None, None) => true,
      _ => false,
    })
}

/// 默认版本下 A / B / C 三个题库合并成一份（按 A、B、C 顺序；加载失败的题库跳过）。
///
/// 题库浏览每次进入都要这份合集：逐题深拷贝约 3500 道题在手机上要几十毫秒，
/// 题库没变时直接复用上一次的。
pub async fn all_banks_merged() -> Questions {
  let mut parts = Vec::with_capacity(Bank::ALL.len());
  for bank in Bank::ALL {
    parts.push(load_bank(None, bank, false).await.ok());
  }
  if let Some(hit) = MERGED.with_borrow(|m| {
    m.as_ref()
      .filter(|(src, _)| same_banks(src, &parts))
      .map(|(_, qs)| qs.clone())
  }) {
    return hit;
  }
  let mut merged = Vec::with_capacity(parts.iter().flatten().map(|qs| qs.len()).sum());
  for qs in parts.iter().flatten() {
    merged.extend(qs.iter().cloned());
  }
  let merged: Questions = Arc::new(merged);
  MERGED.with_borrow_mut(|m| *m = Some((parts, merged.clone())));
  merged
}

/// 在后台把这些题库当前版本（默认版本）的解析并入 `index`。
///
/// 错题本、考后复盘的快照里存的是存档当时的解析；页面展示时用 `index` 换成题库现在的，
/// 保证全站读到的是同一份解析。要点：
/// - **只拉调用方传进来的题库**（用 `banks_for` 按快照 id 算），没有快照就传空、什么都不拉；
/// - **每个题库各自并发地拉、各自并入**，哪个先到哪个先生效，页面从不等它；
/// - 某个题库加载失败只是少一部分，对认不出的题沿用快照，页面不会因此依赖网络；
/// - 等题库期间页面被销毁时信号已释放，`try_update` 什么都不写。
///
/// 副作用：`load_bank` 首次加载默认题库会记录内容摘要（见 `bank_updates::observe`），
/// 所以这里拉过的题库之后有更新也会提示 —— 快照来自这些题库，用户本就在用它们。
pub fn spawn_explanation_index(banks: Vec<Bank>, index: RwSignal<ExplanationIndex>) {
  for bank in banks {
    spawn_local(async move {
      if let Ok(qs) = load_bank(None, bank, false).await {
        index.try_update(|idx| idx.extend(qs.iter()));
      }
    });
  }
}

/// 题目快照该显示的解析，随 `index` 的到达自动更新（交给 `ExplanationCard`）。
pub fn snapshot_explanation(
  index: ReadSignal<ExplanationIndex>,
  question: QuestionItem,
) -> Signal<Option<String>> {
  Signal::derive(move || index.with(|idx| idx.question_explanation(&question)))
}

/// 考后复盘某一项该显示的解析，随 `index` 的到达自动更新（交给 `ExplanationCard`）。
pub fn review_explanation(
  index: ReadSignal<ExplanationIndex>,
  item: ReviewItem,
) -> Signal<Option<String>> {
  Signal::derive(move || index.with(|idx| idx.review_explanation(&item)))
}

async fn check_version(version_id: &str) -> VersionStatus {
  // 配置里带修订号的题库按「可用」算，不为了判断能不能用就把整份题库下载、解析一遍：
  // 修订号由构建后处理按文件内容写入，文件缺失时构建直接失败（`tools/postbuild.rs`
  // 的 `stamp_bank_revisions`），所以「有修订号」就等于「文件在」。此前像素风首页的题库选择器
  // 一进来就把 A / B / C 三个题库（约 3.45 MB JSON）全部解析一遍，只为点亮三个按钮。
  // 开发环境没有修订号，照旧逐个加载判断；真正用到时加载失败，由各页面的错误提示兜底。
  let cfg = load_config(false).await.ok();
  let mut available_banks = Vec::new();
  for bank in Bank::ALL {
    let stamped = match cfg.as_ref() {
      Some(cfg) => cfg
        .rev_of(&resolve_url(Some(version_id), bank).await)
        .is_some(),
      None => false,
    };
    if stamped || bank_available(Some(version_id), bank).await {
      available_banks.push(bank);
    }
  }
  VersionStatus {
    version_id: version_id.to_owned(),
    is_available: !available_banks.is_empty(),
    available_banks,
    last_checked: now_ms(),
    error: None,
  }
}

/// 获取版本状态（可用 1 分钟、不可用 10 秒缓存）。
pub async fn version_status(version_id: &str, force: bool) -> VersionStatus {
  if !force {
    let cached = CACHE.with_borrow(|c| c.status.get(version_id).cloned());
    if let Some(s) = cached {
      let max_age = if s.is_available {
        CACHE_DURATION
      } else {
        SHORT_CACHE_DURATION
      };
      if now_ms() - s.last_checked < max_age {
        return s;
      }
    }
  }
  if force {
    CACHE.with_borrow_mut(|c| c.questions.clear());
  }
  let status = check_version(version_id).await;
  CACHE.with_borrow_mut(|c| c.status.insert(version_id.to_owned(), status.clone()));
  status
}

/// 加载失败后的最短重试间隔（毫秒）。
///
/// 失败结果**不会**写入常驻缓存（否则一次网络抖动会让整个会话都拿不到数据），
/// 但也不能因此每帧都重试 —— 离线时那样会打出一串必然失败的请求。
pub(crate) const RETRY_BACKOFF_MS: i64 = 30_000;

// 上次加载失败的时间戳（毫秒），0 表示从未失败。
thread_local! {
  static GLOSSARY_FAILED_AT: Cell<i64> = const { Cell::new(0) };
  static INDEX_FAILED_AT: Cell<i64> = const { Cell::new(0) };
}

/// 距上次失败是否已超过退避窗口（可以再试一次）。
fn backoff_elapsed(failed_at: &'static std::thread::LocalKey<Cell<i64>>) -> bool {
  retry_allowed(failed_at.with(Cell::get))
}

/// 退避判定本身，供按「资源」而非按「固定槽位」记录失败时间的调用方复用。
pub(crate) fn retry_allowed(last: i64) -> bool {
  if last == 0 {
    return true;
  }
  // 系统时钟被回拨时 `now < last`，差值会为负；此时按「已过期」处理，否则退避窗口
  // 在下一次时钟追上之前会一直不生效。
  let now = now_ms();
  now < last || now - last >= RETRY_BACKOFF_MS
}

/// 记录一次失败时间戳。
fn mark_failed(failed_at: &'static std::thread::LocalKey<Cell<i64>>) {
  failed_at.with(|c| c.set(now_ms()));
}

static GLOSSARY: OnceLock<Glossary> = OnceLock::new();
/// 加载失败时返回的空术语表。
///
/// 单独一个 `OnceLock`：它只作为「本次失败」的返回值，不污染 [`GLOSSARY`]，
/// 因此退避窗口过后仍能重新加载。
static EMPTY_GLOSSARY: OnceLock<Glossary> = OnceLock::new();

/// 已加载的术语表（尚未加载时为 `None`）。
pub fn glossary_loaded() -> Option<&'static Glossary> {
  GLOSSARY.get()
}

/// 术语表：首次使用时拉取 `/data/glossary/*.json`（按分类拆分，Service Worker 预缓存，离线可用），
/// 之后复用内存缓存。不嵌入 wasm 以减小首屏下载体积。
pub async fn load_glossary() -> &'static Glossary {
  if let Some(g) = GLOSSARY.get() {
    return g;
  }
  if !backoff_elapsed(&GLOSSARY_FAILED_AT) {
    return EMPTY_GLOSSARY.get_or_init(Glossary::default);
  }
  let mut parsed = Vec::with_capacity(GLOSSARY_FILES.len());
  for name in GLOSSARY_FILES {
    let url = format!("/data/glossary/{name}.json");
    match fetch_text(&url, CacheMode::Default).await {
      Ok(text) => match serde_json::from_str::<Glossary>(&text) {
        Ok(g) => parsed.push(g),
        Err(e) => web_sys::console::error_1(
          &tf("common.error-failed-to-parse", &[(name), &(e).to_string()]).into(),
        ),
      },
      Err(e) => web_sys::console::error_1(
        &tf("common.error-failed-to-load", &[(name), &(e).to_string()]).into(),
      ),
    }
  }
  if parsed.len() < GLOSSARY_FILES.len() {
    // 有任一文件解析失败就不写入常驻缓存（否则一次网络抖动会让整个会话拿到不完整的
    // 术语表），记为失败、退避后再试。
    mark_failed(&GLOSSARY_FAILED_AT);
    return EMPTY_GLOSSARY.get_or_init(Glossary::default);
  }
  GLOSSARY_FAILED_AT.with(|c| c.set(0));
  GLOSSARY.get_or_init(|| Glossary::merged(parsed))
}

thread_local! {
  /// 当前译文：`(语言, 中文原文 → 译文)`，按模块分批翻译、构建时合并导出。
  ///
  /// 连语言一起存，是因为切换界面语言时必须能看出「手里这份是哪一语言的」——
  /// 只存词典的话，zh → en 之后切到 es 会被「已加载」短路掉，西班牙语界面显示英文译文。
  ///
  /// 用 `RefCell` 而非 `OnceLock`：切语言要整体替换，而 `OnceLock` 只在首次写入生效。
  /// 所有读写都在主线程（wasm 单线程），不存在并发竞争。
  static KNOWLEDGE_I18N: RefCell<Option<(String, HashMap<String, String>)>> =
    const { RefCell::new(None) };
  /// 译文加载完成的版本号。
  ///
  /// 词典是异步拉取的，而知识页的条目是 `&'static` 切片、只会构建一次视图 —— 不通知
  /// 响应式系统的话，译文到达后页面不会重算，仍然停在中文。组件通过 [`track_knowledge`]
  /// 订阅这个信号。
  ///
  /// 用 `ArcRwSignal` 而非 `RwSignal`：`RwSignal` 是 arena 分配的，会随创建时所在的
  /// 响应式 `Owner` 一起被释放，而首次订阅发生在页面组件内部 —— 离开该页面后这个
  /// 「全局」信号就失效了。引用计数信号只要还有引用就一直有效。
  static KNOWLEDGE_READY: ArcRwSignal<u32> = ArcRwSignal::new(0);
  // 英文词典失败不应阻止用户立即切换到西语。
  static KNOWLEDGE_FAILED_AT: RefCell<BTreeMap<String, i64>> = const { RefCell::new(BTreeMap::new()) };
}

/// 订阅知识库译文的加载状态；译文到达后调用方会重新求值。
///
/// 没有响应式观察者时（事件回调 / `spawn_local` / 挂载前）不订阅，理由见
/// [`crate::i18n`] 的 `observed`。
pub fn track_knowledge() {
  if !crate::i18n::observed() {
    return;
  }
  // 切回中文不发请求，不能只等下一本词典到达才刷新。
  crate::i18n::locale().track();
  KNOWLEDGE_READY.with(|s| s.track());
}

/// 当前译文是否已就绪且属于 `lang`。
///
/// 调用方应拿它判断是否需要加载，而不是只看「有没有词典」—— 后者在切语言后会误判为就绪。
#[must_use]
pub fn knowledge_i18n_ready(lang: &str) -> bool {
  KNOWLEDGE_I18N.with(|c| c.borrow().as_ref().is_some_and(|(l, _)| l == lang))
}

/// 加载某语言的知识库正文译文。
///
/// 词典可能很大（全部模块合计可达数万条），因此只在切到非中文界面时才拉取；
/// 拉取失败不缓存空结果，退避后可重试（同 [`load_glossary`]）。
///
/// 已缓存的语言与 `lang` 不一致时会重新拉取 —— 否则 en → es 会一直沿用英文词典。
pub async fn load_knowledge_i18n(lang: &str) {
  let can_retry = || {
    KNOWLEDGE_FAILED_AT.with(|times| times.borrow().get(lang).copied().is_none_or(retry_allowed))
  };
  if knowledge_i18n_ready(lang) || !can_retry() {
    return;
  }
  if lang == "zh" {
    // 中文无需译文，空词典即可（同样记下语言，切走再切回来才不会误判）。
    set_knowledge_i18n(lang.to_owned(), HashMap::new());
    return;
  }
  let url = format!("/data/knowledge-i18n/{lang}.json");
  // 页面、溯源行和全局更新提示可能同时挂载。只由首个请求解析并通知所有订阅方；
  // 不同语言的地址互不阻塞。
  Inflight::wait_cleared(&url).await;
  // 被唤醒后按结果分流：先来者成功则词典已就绪；失败则退避未过（不让等待者逐个重试）；
  // 语言已切走则不再拉旧语言。只有先来者被取消（既没词典也没记失败）时才自己接手。
  if knowledge_i18n_ready(lang)
    || !can_retry()
    || leptos::prelude::GetUntracked::get_untracked(&crate::i18n::locale()).code() != lang
  {
    return;
  }
  let _inflight = Inflight::register(&url);
  let dict: Option<HashMap<String, String>> = match fetch_text(&url, CacheMode::Default).await {
    Ok(text) => serde_json::from_str(&text).ok(),
    Err(_) => None,
  };
  // 过期响应丢弃：拉取期间用户又切了语言（en → es），慢的旧语言包晚到会把西语词典覆盖掉，
  // 而 `ensure_knowledge_i18n` 只订阅语言、不会重拉 —— 界面就停在英文正文直到下次切换。
  // 同一思路见 `i18n::set_locale` 的 `SWITCH_SEQ`。
  if leptos::prelude::GetUntracked::get_untracked(&crate::i18n::locale()).code() != lang {
    return;
  }
  // 空词典不落常驻缓存：否则一次拉取失败（或尚未翻译）就会让后续请求一直走不到重试。
  if let Some(d) = dict.filter(|d| !d.is_empty()) {
    set_knowledge_i18n(lang.to_owned(), d);
    KNOWLEDGE_FAILED_AT.with(|times| times.borrow_mut().remove(lang));
  } else {
    KNOWLEDGE_FAILED_AT.with(|times| times.borrow_mut().insert(lang.to_owned(), now_ms()));
  }
}

/// 确保当前界面语言的知识库译文正在拉取。
///
/// 必须在**响应式上下文**里调用（组件的 `Effect` 内）：内部订阅界面语言，切语言后会
/// 重新判断并拉新词典 —— 否则 en → es 会一直沿用英文词典。
///
/// 展示 `crates/core` 正文的页面都要挂它一次；走 [`KnowledgePage`](crate::components::common::KnowledgePage)
/// 外壳的页面由外壳代劳，自带页头的页面（如 `/antennas`）要自己调。
pub fn ensure_knowledge_i18n() {
  let l = crate::i18n::locale().get();
  // 按「当前语言的译文是否已就绪」判断，而不是「有没有词典」—— 后者在 zh → en → es
  // 之后会误判为就绪，让西班牙语界面继续显示英文译文。
  if l != crate::i18n::Locale::Zh && !knowledge_i18n_ready(l.code()) {
    leptos::task::spawn_local(async move {
      load_knowledge_i18n(l.code()).await;
    });
  }
}

/// 在页面 / 组件体里调用一次：挂上 [`ensure_knowledge_i18n`] 的 `Effect`。
///
/// 页面用了 `kt_tracked` / `core_text_tracked` 渲染 `crates/core` 的中文原文，就必须调它（或者走
/// [`KnowledgePage`](crate::components::common::KnowledgePage) 外壳）——不然以英文 / 西语直接
/// 打开该页时词典永远不来，文案停在中文。这条由 `cargo make check-structure` 守着。
pub fn use_knowledge_i18n() {
  leptos::prelude::Effect::new(move |_| ensure_knowledge_i18n());
}

/// 两套皮肤共用溯源表和译文，未登记的域不显示依据。
pub(crate) fn use_provenance(domain: &str) -> Option<&'static Provenance> {
  let Some(entry) = provenance::for_domain(domain) else {
    // 拼错域名也会表现成不标，开发时给出诊断。
    #[cfg(debug_assertions)]
    web_sys::console::warn_1(&format!("[provenance] 溯源表里没有域「{domain}」").into());
    return None;
  };
  // 部分宿主只在页尾使用知识库文案，不一定挂了 KnowledgePage。
  use_knowledge_i18n();
  Some(entry)
}

/// 替换当前译文并通知订阅方重算。
fn set_knowledge_i18n(lang: String, dict: HashMap<String, String>) {
  KNOWLEDGE_I18N.with(|c| *c.borrow_mut() = Some((lang, dict)));
  KNOWLEDGE_READY.with(|s| s.update(|n| *n += 1));
}

/// 翻译一条知识库正文；无译文时回退中文原文。
///
/// 与界面文案的 `t()` 分开，是因为两者的 key 来源不同：界面文案以中文原文为 key 写在
/// `i18n.rs` 里，知识库正文则由 `data/knowledge-i18n/` 按模块维护。
#[must_use]
pub fn kt(text: &str) -> String {
  let lang = crate::i18n::locale().with_untracked(|l| l.code());
  KNOWLEDGE_I18N.with(|c| {
    c.borrow()
      .as_ref()
      .filter(|(loaded, _)| loaded == lang)
      .and_then(|(_, d)| d.get(text).cloned())
      .unwrap_or_else(|| text.to_owned())
  })
}

/// [`kt`] 的响应式版本：先订阅译文加载状态再查词典。
///
/// 译文是异步拉取的，在 `move ||` 闭包里用它，词典到达（或切语言）后文本才会重算；
/// 直接调 [`kt`] 只在渲染瞬间取一次，词典晚到就永远停在中文。
#[must_use]
pub fn kt_tracked(text: &str) -> String {
  track_knowledge();
  kt(text)
}

/// 翻译 `crates/core` 里的中文原文标签：界面词典的反向索引（页面标题、分类名）优先，
/// 查不到再回退知识库词典。
///
/// 数据驱动的 `t(变量)` 调用点（取值来自 core 数据表）用它：这类原文有的只在界面词典、
/// 有的只在知识库词典，单走 `t` 会让后者在英文 / 西语界面里原样漏出中文。同样要在
/// `move ||` 闭包里调用，并保证页面已挂 [`ensure_knowledge_i18n`]。
#[must_use]
pub fn core_text_tracked(text: &str) -> String {
  let ui = crate::i18n::t(text);
  if ui == text { kt_tracked(text) } else { ui }
}

thread_local! {
  /// 题目搜索索引：`(题库数据修订号, 索引)`。
  ///
  /// 用 `RefCell` 而非 `OnceLock`：题库数据更新后索引必须能整体替换 —— 索引里是按
  /// **题号**给出的跳转链接（`/browse?bank=A&q=…`），数据一变旧索引就会指到别的题。
  /// 修订号来自 `config.json` 里 A/B/C 三库的内容哈希（构建后处理写入）。
  static QUESTION_INDEX: RefCell<Option<(String, Arc<Vec<QuestionSearchEntry>>)>> =
    const { RefCell::new(None) };
}

/// 已加载的题目搜索索引（尚未加载时为 `None`）。
pub fn question_index_loaded() -> Option<Arc<Vec<QuestionSearchEntry>>> {
  QUESTION_INDEX.with_borrow(|c| c.as_ref().map(|(_, idx)| idx.clone()))
}

/// 索引地址：带题库修订号时加 `?v=`，让浏览器与 Service Worker 把它当成新资源。
/// `rev` 是内容哈希（十六进制），无 URL 保留字符，可直接拼接。
#[must_use]
fn question_index_url(rev: &str) -> String {
  if rev.is_empty() {
    "/questions/search-index.json".to_owned()
  } else {
    format!("/questions/search-index.json?v={rev}")
  }
}

/// 当前缓存里的索引（没有则空索引）。
fn current_question_index() -> Arc<Vec<QuestionSearchEntry>> {
  QUESTION_INDEX
    .with_borrow(|c| c.as_ref().map(|(_, idx)| idx.clone()))
    .unwrap_or_default()
}

/// 题目搜索索引：首次使用时拉取 `/questions/search-index.json`（由 `postbuild` 生成，
/// 仅含题干 + 解析，不增大首屏），之后按题库数据修订号复用内存缓存。
///
/// 数据更新（`cargo make questions-normalize` / `dataset` 会重写题库并与索引一起刷新）
/// 后修订号变化，这里会重新拉取；离线时 Service Worker 会回退到忽略查询串的缓存副本，
/// 因此离线搜索仍然可用。
///
/// 返回 `(索引, 是否刷新)`：仅当修订号变化且成功拉取到新索引时为 `true`，
/// 调用方可据此决定是否重算依赖该索引的结果。
pub async fn load_question_index() -> (Arc<Vec<QuestionSearchEntry>>, bool) {
  let rev = load_config(false)
    .await
    .ok()
    .map_or_else(String::new, |cfg| cfg.questions_rev());
  if let Some((cached_rev, index)) = QUESTION_INDEX.with_borrow(Clone::clone)
    && cached_rev == rev
  {
    return (index, false);
  }
  if !backoff_elapsed(&INDEX_FAILED_AT) {
    return (current_question_index(), false);
  }
  let entries = match fetch_text(&question_index_url(&rev), CacheMode::Default).await {
    Ok(text) => serde_json::from_str::<Vec<QuestionSearchEntry>>(&text).unwrap_or_default(),
    Err(_) => Vec::new(),
  };
  if entries.is_empty() {
    // 失败时保留旧索引（旧索引总比空结果好），退避后再试。
    mark_failed(&INDEX_FAILED_AT);
    return (current_question_index(), false);
  }
  INDEX_FAILED_AT.with(|c| c.set(0));
  let index = Arc::new(entries);
  QUESTION_INDEX.with_borrow_mut(|c| *c = Some((rev, index.clone())));
  (index, true)
}

/// 强制刷新配置与全部版本状态。
pub async fn refresh_all() -> Result<(), AppError> {
  let versions = all_versions(true).await?;
  for v in &versions {
    version_status(&v.id, true).await;
  }
  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn index_url_carries_bank_rev() {
    // 开发环境（config.json 无 rev）退回无参数地址，与服务端 no-cache 策略配合
    assert_eq!(question_index_url(""), "/questions/search-index.json");
    // 有修订号时带上 ?v=，题库更新后浏览器 / Service Worker 视为新资源
    assert_eq!(
      question_index_url("aaaa1111bbbb2222cccc3333"),
      "/questions/search-index.json?v=aaaa1111bbbb2222cccc3333"
    );
  }
}
