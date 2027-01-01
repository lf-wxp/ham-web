//! 浏览器相关的小工具。

use std::cell::RefCell;
use std::collections::HashMap;
use std::fmt::Write as _;
use std::sync::atomic::{AtomicU32, Ordering};
use std::time::Duration;

use crate::i18n::{t, tf};
use ham_web_core::nec_designs::{CORRUPT_KEY, DESIGNS_KEY, DesignBook};
use ham_web_core::qsl_image;
use ham_web_core::qso_audio;
use leptos::prelude::{
  GetValue, SetValue, StoredValue, TimeoutHandle, on_cleanup, set_timeout_with_handle,
};
use wasm_bindgen::closure::Closure;
use wasm_bindgen::{JsCast, JsValue};

/// 当前时间（毫秒时间戳）。
pub fn now_ms() -> i64 {
  js_sys::Date::now() as i64
}

/// 本机时区相对 UTC 的偏移（分钟，东八区 = 480）。
///
/// `getTimezoneOffset()` 返回「本地比 UTC 晚多少分钟」（东八区是 -480），取负才是偏移。
pub fn utc_offset_minutes() -> i32 {
  -js_sys::Date::new_0().get_timezone_offset() as i32
}

/// 某时间戳（毫秒）所在的本地日期 `YYYY-MM-DD`。
pub fn local_day(ms: f64) -> String {
  let d = js_sys::Date::new(&JsValue::from_f64(ms));
  format!(
    "{:04}-{:02}-{:02}",
    d.get_full_year(),
    d.get_month() + 1,
    d.get_date()
  )
}

/// 今天的本地日期 `YYYY-MM-DD`。
pub fn local_today() -> String {
  local_day(js_sys::Date::now())
}

/// `[0, 1)` 随机数。
pub fn random() -> f64 {
  js_sys::Math::random()
}

/// 生成页面内唯一 ID（替代 React `useId`）。
pub fn unique_id(prefix: &str) -> String {
  static NEXT: AtomicU32 = AtomicU32::new(1);
  format!("{prefix}-{}", NEXT.fetch_add(1, Ordering::Relaxed))
}

/// 「组件还挂着吗」的守卫，配合 `spawn_local` 的异步续体使用。
///
/// `leptos::task::spawn_local` **不会**随组件卸载取消：`await` 之后若再碰组件里创建的
/// 响应式值，而组件已被卸载（信号随之释放），**读**（`get` / `get_value` / `with`）会
/// panic 并带走整个 wasm 实例，**写**（`set` / `update`）则是静默空操作 —— 那笔写永远
/// 丢失且没有任何提示。两种情况都必须靠这个守卫提前返回 ——
/// 与 `ui/popover.rs` 里记的是同一个坑。
///
/// 必须在**组件体**里调用：它靠 `on_cleanup` 置位，而 `on_cleanup` 在没有 Owner 上下文时
/// 是**静默空操作**（事件回调、定时器回调里调用会拿不到保护）。用法：
///
/// ```ignore
/// let alive = util::mount_guard();
/// spawn_local(async move {
///   let data = fetch().await;
///   if !alive() {
///     return; // 用户已经离开这个页面，信号不再有效
///   }
///   result.set(data);
/// });
/// ```
pub fn mount_guard() -> impl Fn() -> bool + Clone + 'static {
  let disposed = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));
  let flag = disposed.clone();
  leptos::prelude::on_cleanup(move || flag.store(true, Ordering::Relaxed));
  move || !disposed.load(Ordering::Relaxed)
}

/// 对 URL 查询参数值做 percent-encode（等价 JS 的 `encodeURIComponent`）。
///
/// 拼 `/browse?q={query}` 这类链接时必须编码：查询串含空格、`&`、`#` 时不编码会截断
/// URL 或凭空多出查询参数。
///
/// 用纯 Rust 实现而不是 `js_sys::encode_uri_component`，是为了让 `cargo test` 在原生
/// 目标下也能覆盖到它（wasm-bindgen 的接口在原生目标下调用即 panic）。
#[must_use]
pub fn encode_uri_component(s: &str) -> String {
  let mut out = String::with_capacity(s.len());
  for b in s.as_bytes() {
    match b {
      b'A'..=b'Z'
      | b'a'..=b'z'
      | b'0'..=b'9'
      | b'-'
      | b'_'
      | b'.'
      | b'!'
      | b'~'
      | b'*'
      | b'\''
      | b'('
      | b')' => out.push(char::from(*b)),
      // 其余（含多字节 UTF-8 与 `&` `=` `#` `%` 等）逐字节编码。
      _ => write!(out, "%{b:02X}").expect("写入 String 不会失败"),
    }
  }
  out
}

/// [`encode_uri_component`] 的逆运算：把 `%XX` 还原成字节再按 UTF-8 解码。
///
/// 给 `location.hash` 用：浏览器返回的是编码形式（`#%E5%A4%A9%E7%BA%BF`），而元素 `id` 是原文。
/// 与 JS 的 `decodeURIComponent` 不同，**格式不对时不报错而是原样保留**：这里的输入来自地址栏，
/// 用户能随便写，一个孤立的 `%` 不该让整次锚点定位失效。解出来不是合法 UTF-8 时整串原样返回。
/// 同样用纯 Rust 实现，原因同 [`encode_uri_component`]。
#[must_use]
pub fn decode_uri_component(s: &str) -> String {
  let bytes = s.as_bytes();
  let mut out = Vec::with_capacity(bytes.len());
  let mut i = 0;
  while i < bytes.len() {
    let hex = |b: u8| char::from(b).to_digit(16);
    match (
      bytes[i],
      bytes.get(i + 1).copied(),
      bytes.get(i + 2).copied(),
    ) {
      (b'%', Some(h), Some(l)) if hex(h).is_some() && hex(l).is_some() => {
        // `hex` 刚验证过两位都是十六进制，乘加不会溢出 u8。
        out.push((hex(h).unwrap_or(0) * 16 + hex(l).unwrap_or(0)) as u8);
        i += 3;
      }
      (b, _, _) => {
        out.push(b);
        i += 1;
      }
    }
  }
  String::from_utf8(out).unwrap_or_else(|_| s.to_owned())
}

/// 复阻抗文案：`R ± jX`（X 为负时用减号，不会写成 `+ j-50.0`）。
///
/// 数字格式由 `f` 决定：`/nec` 按量级挑小数位、`/smith` 固定一位 —— 两边共用同一处
/// 符号逻辑，免得一处改成 `−`、另一处还是 `-`。
#[must_use]
pub fn fmt_z(r: f64, x: f64, f: impl Fn(f64) -> String) -> String {
  let sign = if x < 0.0 { "−" } else { "+" };
  format!("{} {sign} j{}", f(r), f(x.abs()))
}

pub fn window() -> web_sys::Window {
  web_sys::window().expect("window should exist in browser")
}

pub fn document() -> web_sys::Document {
  window().document().expect("document should exist")
}

/// 当前设备是否是「粗指针」（触屏），取值同 CSS 的 `@media (pointer: coarse)`。
///
/// **样式一律用 CSS 媒体查询**，不要在组件体里拿它切 class（那等于在信号外读环境）。
/// 这里只服务「要不要执行某个交互」：例如首次进入考试页是否自动弹快捷键说明 ——
/// 触屏上没有键盘，弹出来只是挡住首屏。
pub fn is_coarse_pointer() -> bool {
  window()
    .match_media("(pointer: coarse)")
    .ok()
    .flatten()
    .is_some_and(|mql| mql.matches())
}

pub fn body() -> Option<web_sys::HtmlElement> {
  document().body()
}

/// 吸顶层的下沿（视口坐标）：滚动落点要让出的高度。
///
/// 两套皮肤吸在顶上的不是同一个东西：
/// - 像素风：页头 `sticky`，它的底边就是让位线；
/// - 现代风：页头是 `static`（标题进正文流、随内容滚走），吸顶的只有顶栏 `.md-nav`。
///   这时仍量页头底边，它会随滚动变成负数、偏移被反向叠加 —— 离页顶越远冲得越过头，
///   在页顶时又多让出整个页头的高度。
fn sticky_inset() -> f64 {
  let doc = document();
  let header = doc.query_selector("main header").ok().flatten();
  let header_pinned = header.as_ref().is_some_and(|h| {
    window()
      .get_computed_style(h)
      .ok()
      .flatten()
      .and_then(|style| style.get_property_value("position").ok())
      .is_some_and(|position| position == "sticky" || position == "fixed")
  });
  if !header_pinned && let Some(nav) = doc.query_selector(".md-nav").ok().flatten() {
    return nav.get_bounding_client_rect().bottom().max(0.0);
  }
  header
    .map(|h| h.get_bounding_client_rect().bottom())
    .unwrap_or(0.0)
}

/// 滚动到元素可见位置，让出「导航栏 + 吸顶页头」的高度。
///
/// 点目录 / 表格跳转时，`scroll_into_view` 把目标滚到视口顶部，开头会被吸顶的
/// 页头盖住 —— 页头高度随译文长度与折行变化，固定的 `scroll-mt-24` 跟不上。
/// 这里按吸顶层的**实际下沿**算偏移（口径见 [`sticky_inset`]），
/// 目标顶部落在它下方 12px 处。现代风由 `html` 的 `scroll-behavior: smooth`
/// 走平滑滚动（像素风是 `auto`），减少动效时 CSS 自动压回 `auto`。
pub fn scroll_to_element(el: &web_sys::Element) {
  scroll_to_element_below(el, 0.0);
}

/// 同 [`scroll_to_element`]，再额外让出 `extra` 像素。
///
/// 页面上有**第二根吸顶栏**（`StickyPanel` 里的查询条 / 工具条）时，目标顶部只让到
/// 导航下沿仍会被那根栏盖住；调用方量出栏的实际高度传进来即可，不写死偏移。
pub fn scroll_to_element_below(el: &web_sys::Element, extra: f64) {
  window().scroll_to_with_x_and_y(0.0, scroll_target_y_below(el, extra));
}

/// 同 [`scroll_to_element`]，但立即到位（不跟现代风的平滑滚动走）。
///
/// 用于「换内容」式的滚动（列表切页回到列表头）：新一页已经换上，再慢慢滚过去只会让人等。
/// 页内跳转不要调用它 —— 那些应当走 [`scroll_to_element`] 的平滑滚动。
pub fn scroll_to_element_instant(el: &web_sys::Element) {
  set_scroll_y_instant(scroll_target_y_below(el, 0.0));
}

/// 跳转后给目标的焦点环和吸顶层之间留出空隙。
const SCROLL_GAP: f64 = 12.0;

/// 目标顶部落在吸顶下沿下方 12px 处时的窗口滚动位置。
fn scroll_target_y_below(el: &web_sys::Element, extra: f64) -> f64 {
  let y = el.get_bounding_client_rect().top() + window().scroll_y().unwrap_or(0.0)
    - sticky_inset()
    - extra
    - SCROLL_GAP;
  y.max(0.0)
}

/// 立即把窗口滚到指定纵坐标，不受现代风 `scroll-behavior: smooth` 影响。
///
/// 只给必须即时到位的路径用：自绘滚动条拖拽要跟手、路由切页回顶不能看见上一页滚走。
/// 页内跳转不要调用它 —— 那些应当尊重现代风的平滑滚动。
pub fn set_scroll_y_instant(y: f64) {
  let options = web_sys::ScrollToOptions::new();
  options.set_left(0.0);
  options.set_top(y.max(0.0));
  options.set_behavior(web_sys::ScrollBehavior::Instant);
  window().scroll_to_with_scroll_to_options(&options);
}

/// 根滚动容器当前是否走平滑滚动（现代风且未开减少动效 / 动效降级）。
///
/// 规则来自 CSS（`style/modern/kit/01-base.css`），这里读计算样式而不另订阅风格信号。
fn scrolls_smoothly() -> bool {
  document()
    .document_element()
    .and_then(|root| window().get_computed_style(&root).ok().flatten())
    .and_then(|style| style.get_property_value("scroll-behavior").ok())
    .is_some_and(|value| value.trim() == "smooth")
}

/// 把焦点交给元素，但不让浏览器先把它滚进视口（`preventScroll`）。
///
/// `focus()` 默认会把目标直接滚进视口，那一下是瞬时的：现代风的页内跳转先聚焦再滚动时，
/// 它会抢在平滑滚动之前把页面瞬移到目标，平滑动画只剩一段微调甚至完全不播。
pub fn focus_without_scroll(el: &web_sys::HtmlElement) {
  let options = web_sys::FocusOptions::new();
  options.set_prevent_scroll(true);
  let _ = el.focus_with_options(&options);
}

/// 批量设置 / 移除 DOM 属性（跳转高亮等不触发渲染的就地标记）。
pub fn set_attr_on_all(selector: &str, attr: &str, value: Option<&str>) {
  let Ok(list) = document().query_selector_all(selector) else {
    return;
  };
  for i in 0..list.length() {
    let Some(node) = list.item(i) else {
      continue;
    };
    let Some(el) = node.dyn_ref::<web_sys::Element>() else {
      continue;
    };
    if let Some(v) = value {
      let _ = el.set_attribute(attr, v);
    } else {
      let _ = el.remove_attribute(attr);
    }
  }
}

/// `StickyPanel` 吸顶条最终位置距导航栏下沿的间距。
///
/// 挂载后约 400ms 才写入 inline `top`：写入后直接取 `top - 导航下沿`；
/// 还没写入时页头与吸顶条都还在自然流里，两者底 / 顶差就是同一间距（不受滚动影响）。
pub fn sticky_panel_gap(bar: &web_sys::Element) -> f64 {
  let nav_bottom = document()
    .query_selector(".md-nav")
    .ok()
    .flatten()
    .map_or(0.0, |nav| nav.get_bounding_client_rect().bottom());
  let inline_top = bar
    .dyn_ref::<web_sys::HtmlElement>()
    .and_then(|el| {
      web_sys::HtmlElement::style(el)
        .get_property_value("top")
        .ok()
    })
    .and_then(|v| {
      v.trim()
        .strip_suffix("px")
        .and_then(|n| n.parse::<f64>().ok())
    });
  if let Some(top) = inline_top {
    return (top - nav_bottom).max(0.0);
  }
  document()
    .query_selector("main header")
    .ok()
    .flatten()
    .map_or(0.0, |header| {
      (bar.get_bounding_client_rect().top() - header.get_bounding_client_rect().bottom()).max(0.0)
    })
}

/// 把焦点交给目标（`tabindex="-1"`）并滚到指定吸顶条下方（不写 URL hash）。
///
/// `bar_selector` 是页内第二根吸顶栏（如 `.md-pfx-index` / `.md-form-index`）；
/// 不传或找不到时只让出导航高度。目标若仍被吸顶条压住，按实际矩形再补一次 ——
/// 这一步只在即时滚动时做：平滑滚动是异步动画，滚完之前量到的还是旧位置，补正会把落点算歪。
pub fn focus_and_scroll_below_sticky(target: &web_sys::Element, bar_selector: Option<&str>) {
  if let Some(el) = target.dyn_ref::<web_sys::HtmlElement>() {
    focus_without_scroll(el);
  }
  let bar = bar_selector.and_then(|sel| document().query_selector(sel).ok().flatten());
  let (bar_height, bar_gap) = bar.as_ref().map_or((0.0, 0.0), |bar| {
    (
      bar.get_bounding_client_rect().height(),
      sticky_panel_gap(bar),
    )
  });
  scroll_to_element_below(target, bar_height + bar_gap);
  if let Some(bar) = bar
    && !scrolls_smoothly()
  {
    let gap = target.get_bounding_client_rect().top()
      - (bar.get_bounding_client_rect().bottom() + SCROLL_GAP);
    if gap < 0.0 {
      window().scroll_by_with_x_and_y(0.0, gap);
    }
  }
}

/// 清除页内跳转写下的高亮标记（2s 后或新跳转前）。
///
/// `index_row` 是页内索引项的选择器（如 `.md-rg-index-row`）；`section_marks` 是目标面板 /
/// 区段的选择器列表（各页自己的类名，不带 `[data-on]`）——面板与索引项都由
/// [`jump_to_marked_section`] 加上 `data-on="1"`、索引项另加 `aria-current="location"`。
pub fn clear_section_jump_marks(index_row: &str, section_marks: &str) {
  set_attr_on_all(&format!("{index_row}[data-on]"), "data-on", None);
  set_attr_on_all(&format!("{index_row}[aria-current]"), "aria-current", None);
  set_attr_on_all(section_marks, "data-on", None);
}

/// 跳到页内区块：目标与对应索引项亮 `data-on="1"`（索引项同时标 `aria-current="location"`，
/// 只在这 2s 内存在），焦点交给目标并让出吸顶索引条（`bar`）；不写 URL hash。
///
/// 找不到目标（如首帧后才挂载的块尚未出现）时不改任何标记、返回 `false`。到期清除由调用方
/// 用 [`HighlightTimer`] + [`clear_section_jump_marks`] 负责。
pub fn jump_to_marked_section(id: &str, index_row: &str, section_marks: &str, bar: &str) -> bool {
  let Some(target) = mark_section_jump(id, index_row, section_marks) else {
    return false;
  };
  focus_and_scroll_below_sticky(&target, Some(bar));
  true
}

/// 同 [`jump_to_marked_section`]，用于没有第二根吸顶栏（索引随页面滚走）的锚点目录：
/// 目标只需让出顶栏高度，不按索引条高度加偏移。
pub fn jump_to_marked_section_plain(id: &str, index_row: &str, section_marks: &str) -> bool {
  let Some(target) = mark_section_jump(id, index_row, section_marks) else {
    return false;
  };
  focus_and_scroll_below_sticky(&target, None);
  true
}

/// 目标区块还没挂载时（如 `Deferred` 里的块），每帧重试一次，最多 `frames` 帧。
///
/// 只用一次 0ms 定时器可能先于 `Deferred` 的下一帧挂载触发，补跳会落空；这里按帧重试并有
/// 固定上限，不会变成「等外部状态」的无终止循环。
pub fn retry_on_frames(attempt: std::rc::Rc<dyn Fn() -> bool>, frames: u32) {
  if frames == 0 {
    return;
  }
  leptos::prelude::request_animation_frame(move || {
    if !attempt() {
      retry_on_frames(attempt, frames - 1);
    }
  });
}

/// 给目标面板与对应索引项写上跳转高亮标记（`data-on="1"` + `aria-current="location"`）。
///
/// 找不到目标（如首帧后才挂载的块尚未出现）时不改任何标记，返回 `None`。
fn mark_section_jump(id: &str, index_row: &str, section_marks: &str) -> Option<web_sys::Element> {
  let target = document().get_element_by_id(id)?;
  clear_section_jump_marks(index_row, section_marks);
  let _ = target.set_attribute("data-on", "1");
  if let Ok(Some(link)) = document().query_selector(&format!("{index_row}[aria-controls=\"{id}\"]"))
  {
    let _ = link.set_attribute("data-on", "1");
    let _ = link.set_attribute("aria-current", "location");
  }
  Some(target)
}

/// 聚焦并在吸顶导航与贴底栏之间居中。横屏或长译文让卡片放不下时，优先露出卡片开头。
pub fn focus_and_scroll_centered(target: &web_sys::Element) {
  if let Some(el) = target.dyn_ref::<web_sys::HtmlElement>() {
    focus_without_scroll(el);
  }
  let viewport = window()
    .inner_height()
    .ok()
    .and_then(|height| height.as_f64())
    .unwrap_or_default();
  let top = sticky_inset();
  let rect = target.get_bounding_client_rect();
  let gap = (viewport - top - crate::ui::bottom_inset() - rect.height()) / 2.0;
  let y = window().scroll_y().unwrap_or_default() + rect.top() - top - gap.max(SCROLL_GAP);
  window().scroll_to_with_x_and_y(0.0, y.max(0.0));
}

/// 页内跳转的高亮计时器：`arm` 重新计时、`clear` 取消，随组件卸载自动清理。
///
/// 清除标记的回调既可以直接操作 DOM，也可以捕获页面自己的高亮信号。
#[derive(Clone, Copy)]
pub struct HighlightTimer<F> {
  handle: StoredValue<Option<TimeoutHandle>>,
  clear_marks: F,
  duration_ms: u64,
}

impl<F: Fn() + Copy + Send + Sync + 'static> HighlightTimer<F> {
  /// 在当前响应式作用域创建；作用域清理时取消未触发的计时。
  pub fn new(duration_ms: u64, clear_marks: F) -> Self {
    let timer = Self {
      handle: StoredValue::new(None),
      clear_marks,
      duration_ms,
    };
    on_cleanup(move || timer.clear());
    timer
  }

  /// 取消未触发的计时（不清标记）。
  pub fn clear(&self) {
    if let Some(Some(handle)) = self.handle.try_get_value() {
      handle.clear();
    }
    let _ = self.handle.try_set_value(None);
  }

  /// 重新开始计时；`set_timeout` 失败时立即清掉标记，不把旧高亮留在页面上。
  pub fn arm(&self) {
    self.clear();
    match set_timeout_with_handle(self.clear_marks, Duration::from_millis(self.duration_ms)) {
      Ok(handle) => {
        let _ = self.handle.try_set_value(Some(handle));
      }
      Err(_) => {
        let _ = self.handle.try_set_value(None);
        (self.clear_marks)();
      }
    }
  }
}

/// 把指定 id 的元素滚进视口（尊重元素自身的 `scroll-margin-top`）；找不到时静默跳过。
pub fn scroll_to_id(id: &str) {
  if let Some(el) = document().get_element_by_id(id) {
    el.scroll_into_view();
  }
}

/// 页内锚点跳转：改写 `location.hash` 走同文档 hash 导航（会更新 `:target` 并触发原生滚动）。
///
/// 不交给 `<a>` 默认行为：Leptos Router 会拦截同源 `<a>` 做 pushState，不会更新 `:target` /
/// 触发原生锚点滚动。调用方负责只在普通左键点击（[`crate::after_paint::is_plain_click`]）时
/// 拦下默认行为；带修饰键的点击仍放行给浏览器（新标签 / 复制地址）。同 hash 重复点击
/// 不会触发导航或滚动，或改写失败时，直接滚到目标兜底。
pub fn jump_to_id(id: &str) {
  let target_hash = format!("#{id}");
  let same_hash = window()
    .location()
    .hash()
    .is_ok_and(|current| current == target_hash);
  if same_hash || window().location().set_hash(id).is_err() {
    scroll_to_id(id);
  }
}

/// 页面标题的来源：标题是进入页面时一次性写入的（不在响应式上下文里），切语言时
/// 不会自动重算，因此这里必须只存**可再翻译**的原料（key、实参快照），译文一律在
/// [`apply_title`] 里现查。
///
/// 若存已翻译的文本，切语言时 `t()` 认不出它（既不是 key，也不命中中文反向索引），
/// 标签页会停在旧语言 —— 中文 → 英文之所以看着正常，只是因为反向索引刚好兜住了。
///
/// 这里刻意不用 `RwSignal`：`RwSignal` 是 arena 分配的，会挂到创建时所在的响应式
/// `Owner` 上，随其清理而被释放。首次 `set_title` 发生在页面组件内部，离开该页面后
/// 这个「全局」信号就失效了 —— 之后 `set_title` 静默不生效（标题永远停在第一页），
/// 切语言时 `refresh_title` 访问已释放的信号则直接 panic。标题本身不需要响应式，
/// 用普通 `RefCell` 即可。
#[derive(Clone)]
enum TitleSource {
  /// 从未设置过标题。
  None,
  /// 语义 key（`shell.solar-data`），或运行时才拿到的中文原文（由反向索引兜底）。
  Key(String),
  /// 带占位符的 key + 已确定的实参（如打印页的「打印：错题集」）。
  ///
  /// 实参存**快照**而不是闭包：闭包会捕获页面内的信号，页面卸载后该信号被释放，
  /// 切语言时 `refresh_title` 再调用它就会 panic。
  WithArgs { key: String, args: Vec<String> },
}

thread_local! {
  static TITLE: RefCell<TitleSource> = const { RefCell::new(TitleSource::None) };
}

/// 设置页面标题（浏览器标签，按 [`crate::i18n`] 词典翻译）。
///
/// 传**语义 key**（`set_title("shell.solar-data")`）；只有运行时才拿到的文案
/// （registry 的模块标题、打印页的试卷名）才传中文原文，由反向索引兜底。
pub fn set_title(title: &str) {
  TITLE.with(|slot| *slot.borrow_mut() = TitleSource::Key(title.to_owned()));
  apply_title();
}

/// 设置带占位符的页面标题：`key` 查词典后替换实参，实参本身也过一次词典。
///
/// 实参过词典是为了让 `set_title_with_args("radio.print", &["错题集"])` 这类调用
/// 在切到英文时也能得到「Print: Mistakes」而不是中英混排。
pub fn set_title_with_args(key: &str, args: &[&str]) {
  TITLE.with(|slot| {
    *slot.borrow_mut() = TitleSource::WithArgs {
      key: key.to_owned(),
      args: args.iter().map(|a| (*a).to_owned()).collect(),
    };
  });
  apply_title();
}

/// 语言切换后按当前语言重设标题；未设置过标题时为空操作。
pub fn refresh_title() {
  apply_title();
}

fn apply_title() {
  // 先取出快照再查词典：不把 `RefCell` 借用带进 `t()`（它会订阅响应式信号）。
  // 空 key 保持旧行为 —— 不覆盖 `<title>`，初始 HTML 里的标题更合适。
  let source = TITLE.with(|slot| match &*slot.borrow() {
    TitleSource::None => None,
    TitleSource::Key(k) if k.is_empty() => None,
    other => Some(other.clone()),
  });
  let title = match source {
    None => return,
    Some(TitleSource::Key(k)) => t(&k),
    Some(TitleSource::WithArgs { key, args }) => {
      let resolved: Vec<String> = args.iter().map(|a| t(a)).collect();
      let refs: Vec<&str> = resolved.iter().map(String::as_str).collect();
      tf(&key, &refs)
    }
    Some(TitleSource::None) => return,
  };
  document().set_title(&title);
}

/// 给 `<body>` 增删类名。
pub fn body_class(class: &str, on: bool) {
  if let Some(b) = body() {
    let list = b.class_list();
    let _ = if on {
      list.add_1(class)
    } else {
      list.remove_1(class)
    };
  }
}

/// `localStorage` 读写。读取失败时返回 `None`；写入失败（通常是配额已满）时在 `window` 上派发
/// [`storage::WRITE_FAILED_EVENT`] 事件，由全局提示条提醒用户导出备份。
pub mod storage {
  use std::any::Any;
  use std::cell::RefCell;
  use std::collections::HashMap;
  use std::rc::Rc;

  use serde::Serialize;
  use serde::de::DeserializeOwned;

  /// 写入失败时派发的事件名，`detail` 为失败的 key。
  pub const WRITE_FAILED_EVENT: &str = "ham-storage-write-failed";
  /// 主流浏览器每个源约可存 5M 个 UTF-16 字符（key + value）。
  pub const QUOTA_UNITS: usize = 5 * 1024 * 1024;

  type WriteHook = Rc<dyn Fn(&str)>;
  /// [`get_json_shared`] 的解析缓存：key → （原串，解析结果）。
  type ParsedCache = HashMap<String, (String, Rc<dyn Any>)>;

  thread_local! {
    /// 写入 / 删除后的回调，供自动同步感知「数据变了」（见 `crate::auto_sync`）。
    static WRITE_HOOK: RefCell<Option<WriteHook>> = const { RefCell::new(None) };
    static PARSED: RefCell<ParsedCache> = RefCell::new(HashMap::new());
  }

  /// 注册写入回调（只保留最后一个）。回调拿到被写入 / 删除的 key，**必须很轻**：
  /// 它在每一次 `localStorage` 写入的同步路径上。
  pub fn set_write_hook(hook: impl Fn(&str) + 'static) {
    WRITE_HOOK.with(|h| *h.borrow_mut() = Some(Rc::new(hook)));
  }

  /// 通知「这个 key 刚被写过 / 删过」。写入失败（配额）也通知：多一次无谓的检查，
  /// 好过漏掉 IndexedDB 那一侧已经生效的改动（通联日志的快照写满时就是这样）。
  pub fn notify_write(key: &str) {
    // 先把 `Rc` 克隆出来再调用：回调里可能又写存储（保存同步状态），
    // 持着 `RefCell` 借用去重入会 panic。
    let hook = WRITE_HOOK.with(|h| h.borrow().clone());
    if let Some(hook) = hook {
      hook(key);
    }
  }

  fn local() -> Option<web_sys::Storage> {
    super::window().local_storage().ok().flatten()
  }

  pub fn get(key: &str) -> Option<String> {
    local()?.get_item(key).ok().flatten()
  }

  /// 当前所有 key（不读值，比 [`usage`] 轻）。
  pub fn keys() -> Vec<String> {
    let Some(s) = local() else {
      return Vec::new();
    };
    (0..s.length().unwrap_or(0))
      .filter_map(|i| s.key(i).ok().flatten())
      .collect()
  }

  pub fn set(key: &str, value: &str) {
    if let Some(s) = local()
      && s.set_item(key, value).is_err()
    {
      let init = web_sys::CustomEventInit::new();
      init.set_detail(&key.into());
      if let Ok(ev) = web_sys::CustomEvent::new_with_event_init_dict(WRITE_FAILED_EVENT, &init) {
        let _ = super::window().dispatch_event(&ev);
      }
    }
    notify_write(key);
  }

  /// 各 key 的占用（UTF-16 字符数，key + value），从大到小排列。
  pub fn usage() -> Vec<(String, usize)> {
    let Some(s) = local() else {
      return Vec::new();
    };
    let mut out: Vec<(String, usize)> = (0..s.length().unwrap_or(0))
      .filter_map(|i| s.key(i).ok().flatten())
      .map(|k| {
        let len = s
          .get_item(&k)
          .ok()
          .flatten()
          .map_or(0, |v| v.encode_utf16().count());
        let units = k.encode_utf16().count() + len;
        (k, units)
      })
      .collect();
    out.sort_by_key(|(_, b)| std::cmp::Reverse(*b));
    out
  }

  pub fn remove(key: &str) {
    if let Some(s) = local() {
      let _ = s.remove_item(key);
    }
    PARSED.with_borrow_mut(|m| m.remove(key));
    notify_write(key);
  }

  pub fn get_json<T: DeserializeOwned>(key: &str) -> Option<T> {
    serde_json::from_str(&get(key)?).ok()
  }

  /// 读取并解析 JSON；**原串和上次一样就直接复用上次的解析结果**（共享引用，不克隆）。
  ///
  /// 给「每次交互都要读、值又大」的 key 用（错题本、学习统计、单题统计）：解析几百 KB 的 JSON
  /// 在手机上是几十毫秒，读出原串再比对一次只是内存拷贝。
  ///
  /// 命中的判据是原串本身，而不是「经本模块写入时失效」：备份导入（`backup_apply`）、跨标签页写入、
  /// e2e 直接改 `localStorage` 都不经过这里的写入函数，按原串比对永远读不到旧值。
  /// 同一个 key 被按两种类型读时（比如只取一个字段的精简结构），类型对不上就当未命中重新解析。
  pub fn get_json_shared<T: DeserializeOwned + 'static>(key: &str) -> Option<Rc<T>> {
    let raw = get(key)?;
    let hit = PARSED.with_borrow(|m| {
      m.get(key)
        .filter(|(cached, _)| *cached == raw)
        .and_then(|(_, value)| Rc::clone(value).downcast::<T>().ok())
    });
    if hit.is_some() {
      return hit;
    }
    let value: Rc<T> = Rc::new(serde_json::from_str(&raw).ok()?);
    remember(key, raw, value.clone());
    Some(value)
  }

  /// 取出来改：缓存把自己那份让出来，调用方拿到的通常就是唯一引用，不必整份克隆。
  /// 改完用 [`set_json_shared`] 写回（写回时会重新记进缓存）。
  pub fn take_json<T: DeserializeOwned + Clone + 'static>(key: &str) -> Option<T> {
    let value = get_json_shared::<T>(key)?;
    PARSED.with_borrow_mut(|m| m.remove(key));
    Some(Rc::unwrap_or_clone(value))
  }

  /// 写入并记进缓存：紧接着的下一次 [`get_json_shared`] 直接命中，不必把刚写进去的串再解析一遍。
  pub fn set_json_shared<T: Serialize + 'static>(key: &str, value: T) -> Rc<T> {
    let value = Rc::new(value);
    if let Ok(raw) = serde_json::to_string(&*value) {
      set(key, &raw);
      remember(key, raw, value.clone());
    }
    value
  }

  fn remember(key: &str, raw: String, value: Rc<dyn Any>) {
    PARSED.with_borrow_mut(|m| {
      m.insert(key.to_owned(), (raw, value));
    });
  }

  pub fn set_json<T: Serialize>(key: &str, value: &T) {
    if let Ok(s) = serde_json::to_string(value) {
      set(key, &s);
    }
  }

  /// 写入（失败静默，不派发全局「存储已满」警告），返回是否真的写成功。
  ///
  /// 用于 IndexedDB 已兜底的大数据（如通联日志）的 localStorage 快照：快照写满时
  /// 不应反复弹出警告，真正的数据由 IndexedDB 保证。返回值交给调用方判断这一笔
  /// 是否落地 —— [`crate::kv`] 靠它保证「值 + 版本号」这一对要么一起新、要么一起旧。
  #[must_use]
  pub fn set_silent(key: &str, value: &str) -> bool {
    let ok = local().is_some_and(|s| s.set_item(key, value).is_ok());
    notify_write(key);
    ok
  }

  /// [`set_json`] 的静默版本，见 [`set_silent`]。
  pub fn set_json_silent<T: Serialize>(key: &str, value: &T) {
    if let Ok(s) = serde_json::to_string(value) {
      let _ = set_silent(key, &s);
    }
  }
}

/// 复制文本到剪贴板（Clipboard API，失败时静默忽略）。
pub fn copy_text(text: &str) {
  let _ = window().navigator().clipboard().write_text(text);
}

/// 触发浏览器下载一个文本文件（用于 ADIF 等导出）。
pub fn download_text(filename: &str, content: &str, mime: &str) {
  use wasm_bindgen::JsCast;
  use web_sys::{Blob, BlobPropertyBag, Url};

  // 三步里任何一步失败都要让用户知道：静默 `return` 的话页面上什么都没发生，用户会以为
  // 文件已经下载了（`share_score::download_bytes` 失败时同样报这条）。
  let fail = || crate::ui::push_error(crate::i18n::t("common.download-failed"));
  let props = BlobPropertyBag::new();
  props.set_type(mime);
  let parts = js_sys::Array::new();
  parts.push(&JsValue::from_str(content));
  let Ok(blob) = Blob::new_with_str_sequence_and_options(&parts, &props) else {
    fail();
    return;
  };
  let Ok(url) = Url::create_object_url_with_blob(&blob) else {
    fail();
    return;
  };
  let Ok(el) = document().create_element("a") else {
    let _ = Url::revoke_object_url(&url);
    fail();
    return;
  };
  let a: web_sys::HtmlAnchorElement = el.unchecked_into();
  a.set_href(&url);
  a.set_download(filename);
  if let Some(b) = body() {
    let _ = b.append_child(&a);
    a.click();
    let _ = b.remove_child(&a);
  }
  // 延后回收 URL：`a.click()` 触发的下载在浏览器里是**异步**的，紧跟其后同步
  // `revokeObjectURL` 在部分浏览器 / 大文件下会把下载掐断（URL 已失效）。
  leptos::prelude::set_timeout(
    move || {
      let _ = Url::revoke_object_url(&url);
    },
    std::time::Duration::from_millis(REVOKE_URL_DELAY_MS),
  );
}

/// 下载触发后多久回收 objectURL（毫秒）：够浏览器把下载挂上去，又不至于长期占着内存。
const REVOKE_URL_DELAY_MS: u64 = 60_000;

/// 方案库 → 矩量法求解器的交接键。
///
/// 方案库里的「在求解器中打开」把**模板 id** 写到这个键，`/nec` 挂载时取走并清除，
/// 再按 id 从 `nec_templates` 取正文 —— 存 id 而不是正文：正文动辄十几行，
/// 塞进 localStorage 容易和别的东西混淆，名字与正文也能保持单一来源。
pub const NEC_PENDING_KEY: &str = "nec.pending-template";

/// 把待加载的模板 id 暂存给 `/nec`。
pub fn stash_nec_template(id: &str) {
  if let Some(local) = window().local_storage().ok().flatten() {
    let _ = local.set_item(NEC_PENDING_KEY, id);
  }
}

/// 取出并清除待加载的模板 id（取不到就返回 `None`）。
pub fn take_nec_template() -> Option<String> {
  let local = window().local_storage().ok().flatten()?;
  let id = local.get_item(NEC_PENDING_KEY).ok().flatten()?;
  let _ = local.remove_item(NEC_PENDING_KEY);
  Some(id)
}

/// 根级备份任务持有期间不允许再次导入；提前退出和页面卸载都由 Drop 解锁。
pub struct BackupTaskGuard(leptos::prelude::RwSignal<bool>);

impl Drop for BackupTaskGuard {
  fn drop(&mut self) {
    use leptos::prelude::Set;
    self.0.try_set(false);
  }
}

pub fn begin_backup_task(busy: leptos::prelude::RwSignal<bool>) -> Option<BackupTaskGuard> {
  use leptos::prelude::{GetUntracked, Set};
  if busy.get_untracked() {
    return None;
  }
  busy.set(true);
  Some(BackupTaskGuard(busy))
}

/// 导出模块勾选（见 [`export_backup`]）。
#[derive(Debug, Clone, Copy, Default)]
pub struct BackupModules {
  /// 通联数据（日志 / 台站 / QSL 影像索引）。
  pub log: bool,
  /// QSL 影像本体（IndexedDB 的 `qsl-image:<id>`，数据量大，单独勾选）。
  pub qsl_images: bool,
  /// 通联录音本体（IndexedDB 的 `qso-audio:<id>`）：**默认不勾**，也永远不参与同步。
  pub qso_audio: bool,
  /// 其余本地数据。
  pub other: bool,
}

impl BackupModules {
  /// 远端同步写出的模块：日志和其他数据总是带上，QSL 影像可按配置去掉。
  ///
  /// 远端是一份整体替换的快照，不能让用户逐个模块勾选——漏掉日志就等于把它从远端抹掉，
  /// 而远端又不再等于本机，基线也就没法用来判断「有没有变」。唯一的例外是体积最大的 QSL 影像：
  /// 去掉它是一个明确的、整份同步都遵守的范围（见 `RemoteSyncConfig::exclude_qsl_images`）。
  #[must_use]
  pub const fn for_sync(include_qsl_images: bool) -> Self {
    Self {
      log: true,
      qsl_images: include_qsl_images,
      // 录音只在本机：不上传、不同步，无论同步通道怎么配置。
      qso_audio: false,
      other: true,
    }
  }
}

fn insert_backup_value(
  map: &mut std::collections::BTreeMap<String, String>,
  key: String,
  value: String,
) -> Result<(), String> {
  let bytes = ham_web_core::backup_merge::backup_payload_bytes(map);
  let old = map
    .get(&key)
    .map_or(0, |old| key.len().saturating_add(old.len()));
  let next = bytes
    .saturating_sub(old)
    .saturating_add(key.len())
    .saturating_add(value.len());
  if !ham_web_core::backup_merge::backup_size_is_supported(next) {
    return Err(t("tools.backup-too-large"));
  }
  map.insert(key, value);
  Ok(())
}

/// 按模块导出备份：localStorage 里的 key 按 [`ham_web_core::classify_key`] 归组，
/// QSL 影像本体从 IndexedDB 异步读取后并入同一份 JSON（结构不变：`{key: value}`，
/// 导入侧对 `qsl-image:` 前缀走 IndexedDB 直写，避开 localStorage 配额）。
pub async fn export_backup(modules: BackupModules) -> Result<usize, String> {
  let (json, count) = build_backup(modules).await?;
  let d = js_sys::Date::new_0();
  let stamp = format!(
    "{:04}{:02}{:02}",
    d.get_full_year() as i32,
    d.get_month() as i32 + 1,
    d.get_date() as i32
  );
  download_text(
    &format!("ham-backup-{stamp}.json"),
    &json,
    "application/json",
  );
  Ok(count)
}

/// 按模块生成备份 JSON，返回 `(JSON 文本, 条目数)`（手动下载用，内容是完整的）。
pub async fn build_backup(modules: BackupModules) -> Result<(String, usize), String> {
  let map = collect_backup(modules).await?;
  let json = serialize_backup(&map)?;
  Ok((json, map.len()))
}

/// 远端同步用的备份内容：在 [`build_backup`] 的基础上去掉设备专属的 key
/// （见 [`ham_web_core::remote_sync::is_device_local_key`]）。
///
/// 手动写入与自动写入共用它，内容才可比：自动写入靠指纹判断「有没有变」，
/// 两条路径各带各的缓存 / 偏好，指纹永远对不上。返回 map 而不是文本，是因为指纹要在 map 上算。
pub async fn build_sync_backup(
  modules: BackupModules,
) -> Result<std::collections::BTreeMap<String, String>, String> {
  let mut map = collect_backup(modules).await?;
  map.retain(|key, _| !ham_web_core::remote_sync::is_device_local_key(key));
  Ok(map)
}

/// 把备份 map 序列化成 JSON，并按可恢复性检查体积。
pub fn serialize_backup(
  map: &std::collections::BTreeMap<String, String>,
) -> Result<String, String> {
  let Ok(json) = serde_json::to_string(map) else {
    return Err(t("common.file-read-failed"));
  };
  if !ham_web_core::backup_merge::backup_size_is_supported(json.len()) {
    return Err(t("tools.backup-too-large"));
  }
  Ok(json)
}

// 快照可能过期，甚至因配额不足根本不存在。导出、同步前核对、合并与恢复都必须走同一份清单。
const LARGE_BACKUP_KEYS: [&str; 3] = ["logbook", DESIGNS_KEY, CORRUPT_KEY];

pub(crate) async fn read_backup_value(
  local: &web_sys::Storage,
  key: &str,
) -> Result<Option<String>, String> {
  if LARGE_BACKUP_KEYS.contains(&key) {
    crate::kv::load_large_strict(key).await
  } else {
    local.get_item(key)
  }
  .map_err(|_| t("tools.backup-write-failed"))
}

pub(crate) async fn restore_backup_value(
  local: &web_sys::Storage,
  key: &str,
  value: &str,
) -> Result<(), String> {
  if LARGE_BACKUP_KEYS.contains(&key) {
    if !crate::kv::restore_large(key, value).await {
      return Err(t("tools.backup-write-failed"));
    }
    Ok(())
  } else {
    local
      .set_item(key, value)
      .map_err(|_| t("tools.backup-write-failed"))
  }
}

async fn collect_backup(
  modules: BackupModules,
) -> Result<std::collections::BTreeMap<String, String>, String> {
  let Some(local) = window().local_storage().ok().flatten() else {
    return Err(t("shell.localstorage-unavailable"));
  };
  let len = local.length().unwrap_or(0);
  let mut map = std::collections::BTreeMap::new();
  for i in 0..len {
    if let Ok(Some(key)) = local.key(i)
      && !ham_web_core::remote_sync::is_excluded_from_backup(&key)
      && !LARGE_BACKUP_KEYS.contains(&key.as_str())
      && let Ok(Some(value)) = local.get_item(&key)
    {
      let keep = match ham_web_core::classify_key(&key) {
        ham_web_core::BackupModule::Log => modules.log,
        ham_web_core::BackupModule::QslImage => modules.qsl_images, // 快照侧基本不存在
        ham_web_core::BackupModule::QsoAudio => modules.qso_audio,  // 只有索引在 localStorage
        ham_web_core::BackupModule::Other => modules.other,
      };
      if keep {
        insert_backup_value(&mut map, key, value)?;
      }
    }
  }
  for key in LARGE_BACKUP_KEYS {
    let enabled = if key == "logbook" {
      modules.log
    } else {
      modules.other
    };
    if enabled && let Some(value) = read_backup_value(&local, key).await? {
      insert_backup_value(&mut map, key.to_owned(), value)?;
    }
  }
  // QSL 影像本体：按索引逐个从 IndexedDB 读回。
  //
  // 索引必须直接从 localStorage 读，而不是从上面按模块过滤过的 `map` 里取 ——
  // 它属于「通联」模块，只勾选「QSL 影像」时 `map` 里没有它，影像会被静默漏掉。
  // 索引本身也一并写进备份：没有它，恢复后的影像没人引用、界面上看不到。
  if modules.qsl_images {
    if !modules.log
      && let Some(context) = crate::kv::load_large_strict("logbook")
        .await
        .map_err(|_| t("tools.backup-write-failed"))?
    {
      insert_backup_value(&mut map, qsl_image::BACKUP_LOG_KEY.to_owned(), context)?;
    }
    // 索引损坏与空索引不是一回事，后者会把已有的云端影像当成本机主动删除。
    let index = read_backup_value(&local, qsl_image::INDEX_KEY).await?;
    let ids = index
      .as_deref()
      .map(serde_json::from_str::<Vec<u64>>)
      .transpose()
      .map_err(|_| t("tools.backup-write-failed"))?
      .unwrap_or_default();
    if let Some(index) = index {
      insert_backup_value(&mut map, qsl_image::INDEX_KEY.to_owned(), index)?;
    }
    for id in ids {
      let key = qsl_image::key_for(id);
      if let Some(value) = crate::kv::load_store_only_strict(&key)
        .await
        .map_err(|_| t("tools.backup-write-failed"))?
      {
        insert_backup_value(&mut map, key, value)?;
      }
    }
  }
  // 通联录音：与 QSL 影像同一套规则（索引直接读 localStorage，本体按索引从 IndexedDB 逐个读回），
  // 区别只有一点——它默认不勾选。日志上下文与影像共用同一个 key：导入时按通联身份给 id 做映射。
  if modules.qso_audio {
    if !modules.log
      && !map.contains_key(qsl_image::BACKUP_LOG_KEY)
      && let Some(context) = crate::kv::load_large_strict("logbook")
        .await
        .map_err(|_| t("tools.backup-write-failed"))?
    {
      insert_backup_value(&mut map, qsl_image::BACKUP_LOG_KEY.to_owned(), context)?;
    }
    let index = local.get_item(qso_audio::INDEX_KEY).ok().flatten();
    let ids = index
      .as_deref()
      .and_then(|raw| serde_json::from_str::<Vec<u64>>(raw).ok())
      .unwrap_or_default();
    if let Some(index) = index {
      insert_backup_value(&mut map, qso_audio::INDEX_KEY.to_owned(), index)?;
    }
    for id in ids {
      let key = qso_audio::key_for(id);
      if let Some(value) = crate::kv::load_store_only_strict(&key)
        .await
        .map_err(|_| t("tools.backup-write-failed"))?
      {
        insert_backup_value(&mut map, key, value)?;
      }
    }
  }
  Ok(map)
}

/// 随通联 id 关联、存 IndexedDB 的本机大数据：QSL 影像与通联录音。
///
/// 两者的 key 格式、值的校验各不相同，但备份导入时的处理一模一样（按通联身份映射 id、
/// 旧数据延后清理、索引跟着走），所以描述成数据、循环处理，而不是把一整段逻辑复制两遍。
#[derive(Clone, Copy)]
struct Attachment {
  /// 存储层 key 前缀。
  prefix: &'static str,
  /// localStorage 里的 id 索引 key。
  index_key: &'static str,
  key_for: fn(u64) -> String,
  id_of: fn(&str) -> Option<u64>,
  /// 备份里的值是否像本站写出的数据。
  valid: fn(&str) -> bool,
  /// 索引写回时是否**不论有没有变化**都计入「恢复了几项」：影像沿用历史口径（索引算一项），
  /// 录音只在真的恢复了录音时才计，否则每次恢复都会多出一项莫名其妙的计数。
  index_always_counts: bool,
}

const IMAGE: Attachment = Attachment {
  prefix: qsl_image::KEY_PREFIX,
  index_key: qsl_image::INDEX_KEY,
  key_for: qsl_image::key_for,
  id_of: qsl_image::entry_id_from_key,
  valid: qsl_image::is_valid_stored_value,
  index_always_counts: true,
};

const AUDIO: Attachment = Attachment {
  prefix: qso_audio::KEY_PREFIX,
  index_key: qso_audio::INDEX_KEY,
  key_for: qso_audio::key_for,
  id_of: qso_audio::entry_id_from_key,
  valid: qso_audio::is_valid_stored_value,
  index_always_counts: false,
};

const ATTACHMENTS: [Attachment; 2] = [IMAGE, AUDIO];

/// 一类附件在一次导入里的进度。
#[derive(Default)]
struct AttachmentState {
  /// 导入后仍然有数据的通联 id。
  index: std::collections::BTreeSet<u64>,
  /// 要等所有写入成功后才删的旧数据（此前预扫描里就直接删，若随后写别的 key 失败，会落得
  /// 「日志还是旧的、对应的数据已经没了」，且没法回滚）。
  stale: Vec<String>,
  /// 本次从备份里写入的 key（同一个 id 已经覆盖写入，不能再当旧数据删）。
  written: std::collections::BTreeSet<String>,
  /// 这一类在备份里真的带了数据（合并导入时用来决定要不要写索引）。
  changed: bool,
}

/// 导入一条附件：备份是外部输入，key 与值都按本站写出的格式校验，不合格的条目跳过
/// （不计入返回的条数）。写入走 [`crate::kv::save_store_only`]。
async fn import_attachment(kind: Attachment, key: &str, value: &str) -> Result<bool, String> {
  if (kind.id_of)(key).is_none() || !(kind.valid)(value) {
    return Ok(false);
  }
  if !crate::kv::save_store_only(key, value).await {
    return Err(t("tools.backup-write-failed"));
  }
  Ok(true)
}

/// 导入一条 QSL 影像（账号同步落盘也用它）。
pub(crate) async fn import_qsl_image(key: &str, value: &str) -> Result<bool, String> {
  import_attachment(IMAGE, key, value).await
}

/// 从备份 JSON 恢复本地数据，返回恢复的条目数。
///
/// `qsl-image:` 前缀的键是 IndexedDB 直写数据（localStorage 放不下影像本体），
/// 经 [`import_qsl_image`] 校验后写入；其余仍走 localStorage + 权威层回灌。
pub async fn import_backup(json: &str) -> Result<usize, String> {
  let map = serde_json::from_str(json).map_err(|e| e.to_string())?;
  import_map(map, false).await
}

pub(crate) type BackupMap = std::collections::BTreeMap<String, String>;

pub(crate) async fn import_map(map: BackupMap, merge: bool) -> Result<usize, String> {
  let result = if merge {
    import_backup_merge_inner(map, false).await
  } else {
    import_backup_inner(map).await
  };
  // 无论成败都要丢弃收藏 / 分组 / 笔记的内存缓存：直接写 localStorage 不会触发本标签页的
  // `storage` 事件，缓存不失效的话，之后的一次收藏就会用旧缓存整表覆盖刚恢复的数据。
  crate::store::invalidate_all();
  result
}

/// 自定义远端只能整份写回。先核对所有已知格式与共同历史，有一项不确定就不能写回整份。
pub(crate) async fn import_automatic(
  mut map: BackupMap,
  merge: bool,
  old: &ham_web_core::delta::Base,
) -> Result<ham_web_core::delta::Base, String> {
  use ham_web_core::backup_merge::{known_value_is_valid, merge_value, needs_common_base};
  use ham_web_core::delta::{Resolution, classify, common_base, reconcile};

  let keys = common_base(&map);
  let local = window()
    .local_storage()
    .ok()
    .flatten()
    .ok_or_else(|| t("shell.localstorage-unavailable"))?;
  let unresolved = || t("tools.sync-unresolved");
  for (key, value) in &mut map {
    if !known_value_is_valid(key, value) {
      return Err(unresolved());
    }
    if !merge || key == "logbook" || classify(key) != Some(Resolution::Merge) {
      continue;
    }
    if key.starts_with(qsl_image::KEY_PREFIX) {
      if !qsl_image::is_valid_stored_value(value) {
        return Err(unresolved());
      }
      continue;
    }
    let current = read_backup_value(&local, key).await?;
    if let Some(text) = current.as_deref()
      && !known_value_is_valid(key, text)
    {
      return Err(unresolved());
    }
    *value = match current.as_deref() {
      Some(text) if needs_common_base(key) => reconcile(key, old, text, value),
      cur => merge_value(key, cur, value),
    }
    .ok_or_else(unresolved)?;
  }
  let result = if merge {
    import_backup_merge_inner(map, true).await
  } else {
    import_backup_inner(map).await
  };
  crate::store::invalidate_all();
  result.map(|_| keys)
}

async fn import_backup_inner(map: BackupMap) -> Result<usize, String> {
  let Some(local) = window().local_storage().ok().flatten() else {
    return Err(t("shell.localstorage-unavailable"));
  };
  let mut count = 0;
  let has_logbook = map.contains_key("logbook");
  if map
    .get(DESIGNS_KEY)
    .is_some_and(|raw| DesignBook::parse(raw).is_none())
  {
    return Err(t("tools.backup-write-failed"));
  }
  // 备份里带了索引或日志：导入后要把本机索引按结果重写（日志被换掉时，id 对不上的旧附件要清掉）。
  let rewrite_index: Vec<bool> = ATTACHMENTS
    .iter()
    .map(|a| has_logbook || map.contains_key(a.index_key))
    .collect();
  let mut states: Vec<AttachmentState> = ATTACHMENTS
    .iter()
    .map(|_| AttachmentState::default())
    .collect();
  if let Some(incoming) = map.get("logbook") {
    let _: ham_web_core::logbook::Logbook =
      serde_json::from_str(incoming).map_err(|e| e.to_string())?;
    let current = crate::kv::load_large_strict("logbook")
      .await
      .map_err(|_| t("tools.backup-write-failed"))?;
    let retained = ham_web_core::backup_merge::retained_image_ids(current.as_deref(), incoming);
    for (kind, state) in ATTACHMENTS.iter().zip(states.iter_mut()) {
      let mut old_ids: std::collections::BTreeSet<u64> = local
        .get_item(kind.index_key)
        .map_err(|_| t("tools.backup-write-failed"))?
        .and_then(|v| serde_json::from_str::<Vec<u64>>(&v).ok())
        .unwrap_or_default()
        .into_iter()
        .collect();
      for raw in [current.as_deref(), Some(incoming.as_str())]
        .into_iter()
        .flatten()
      {
        if let Ok(book) = serde_json::from_str::<ham_web_core::logbook::Logbook>(raw) {
          old_ids.extend(book.entries.iter().map(|e| e.id));
        }
      }
      for id in old_ids {
        let key = (kind.key_for)(id);
        if retained.contains(&id) {
          if crate::kv::load_store_only_strict(&key)
            .await
            .map_err(|_| t("tools.backup-write-failed"))?
            .is_some()
          {
            state.index.insert(id);
          }
        } else {
          state.stale.push(key);
        }
      }
    }
  }
  for (k, v) in map {
    if k == qsl_image::BACKUP_LOG_KEY
      || k.ends_with(crate::kv::VERSION_SUFFIX)
      || ham_web_core::remote_sync::is_excluded_from_backup(&k)
      || ATTACHMENTS.iter().any(|a| k == a.index_key)
    {
      continue;
    }
    if let Some((kind, state)) = ATTACHMENTS
      .iter()
      .zip(states.iter_mut())
      .find(|(a, _)| k.starts_with(a.prefix))
    {
      if import_attachment(*kind, &k, &v).await?
        && let Some(id) = (kind.id_of)(&k)
      {
        state.index.insert(id);
        state.written.insert(k.clone());
        state.changed = true;
        count += 1;
      }
      continue;
    }
    restore_backup_value(&local, &k, &v).await?;
    count += 1;
  }
  // 全部写入成功后才清理旧附件。备份里同一个 id 的已经覆盖写入，不能再删；删除失败只留下
  // 一份不在索引里的孤儿（不可见、只占空间），不值得让已经成功的恢复整体报错。
  for state in &states {
    for key in &state.stale {
      if !state.written.contains(key) {
        let _ = crate::kv::remove_store_only(key).await;
      }
    }
  }
  for ((kind, state), rewrite) in ATTACHMENTS.iter().zip(&states).zip(rewrite_index) {
    // 影像沿用历史口径（带日志 / 索引就重写）；录音只在本机原本有索引、或确有录音时才写，
    // 别让没用过录音的人每次恢复都多出一个空的 `qso-audio-index`。
    let existed = local.get_item(kind.index_key).ok().flatten().is_some();
    if !state.index.is_empty() || (rewrite && (kind.index_always_counts || existed)) {
      let value = serde_json::to_string(&state.index).map_err(|e| e.to_string())?;
      local
        .set_item(kind.index_key, &value)
        .map_err(|_| t("tools.backup-write-failed"))?;
      if kind.index_always_counts || state.changed {
        count += 1;
      }
    }
  }
  Ok(count)
}

/// 从备份 JSON **合并**导入：已知类型（日志、收藏、错题本、统计等）做并集 / 累加合并，
/// 其余 key 保留本机不覆盖。返回合并写入的条目数。
pub async fn import_backup_merge(json: &str) -> Result<usize, String> {
  let map = serde_json::from_str(json).map_err(|e| e.to_string())?;
  import_map(map, true).await
}

async fn import_backup_merge_inner(map: BackupMap, prepared: bool) -> Result<usize, String> {
  let Some(local) = window().local_storage().ok().flatten() else {
    return Err(t("shell.localstorage-unavailable"));
  };
  let mut count = 0;
  let mut ids = std::collections::BTreeMap::new();
  let current_log = crate::kv::load_large_strict("logbook")
    .await
    .map_err(|_| t("tools.backup-write-failed"))?;
  if let Some(backup) = map.get("logbook") {
    let (merged, mapping) =
      ham_web_core::backup_merge::merge_logbook_with_ids(current_log.as_deref(), backup)
        .ok_or_else(|| t("tools.backup-write-failed"))?;
    if !crate::kv::restore_large("logbook", &merged).await {
      return Err(t("tools.backup-write-failed"));
    }
    ids = mapping;
    count += 1;
  } else if let Some(context) = map.get(qsl_image::BACKUP_LOG_KEY) {
    ids = ham_web_core::backup_merge::image_ids_for_existing_log(current_log.as_deref(), context);
  } else if current_log.is_none() {
    // 旧版仅影像备份没有日志上下文；仅在本机没有日志时保留原始 ID。
    ids.extend(map.keys().filter_map(|k| {
      ATTACHMENTS
        .iter()
        .find_map(|a| (a.id_of)(k))
        .map(|id| (id, id))
    }));
  }
  let mut states: Vec<AttachmentState> = ATTACHMENTS
    .iter()
    .map(|a| AttachmentState {
      index: local
        .get_item(a.index_key)
        .ok()
        .flatten()
        .and_then(|v| serde_json::from_str::<Vec<u64>>(&v).ok())
        .unwrap_or_default()
        .into_iter()
        .collect(),
      ..AttachmentState::default()
    })
    .collect();
  for (k, v) in map {
    if k == "logbook"
      || k == qsl_image::BACKUP_LOG_KEY
      || ATTACHMENTS.iter().any(|a| k == a.index_key)
      || k.ends_with(crate::kv::VERSION_SUFFIX)
      || ham_web_core::remote_sync::is_excluded_from_backup(&k)
    {
      continue;
    }
    if let Some((kind, state)) = ATTACHMENTS
      .iter()
      .zip(states.iter_mut())
      .find(|(a, _)| k.starts_with(a.prefix))
    {
      let Some(target) = (kind.id_of)(&k).and_then(|id| ids.get(&id)).copied() else {
        continue;
      };
      let key = (kind.key_for)(target);
      // 本机这条通联已经有数据就保留本机的，不用备份里的覆盖。
      if crate::kv::load_store_only_strict(&key)
        .await
        .map_err(|_| t("tools.backup-write-failed"))?
        .is_some()
      {
        state.index.insert(target);
      } else if import_attachment(*kind, &key, &v).await? {
        state.index.insert(target);
        state.changed = true;
        count += 1;
      }
      continue;
    }
    if prepared && ham_web_core::delta::classify(&k) == Some(ham_web_core::delta::Resolution::Merge)
    {
      restore_backup_value(&local, &k, &v).await?;
      count += 1;
      continue;
    }
    let current = read_backup_value(&local, &k).await?;
    if let Some(merged) = ham_web_core::backup_merge::merge_value(&k, current.as_deref(), &v) {
      restore_backup_value(&local, &k, &merged).await?;
      count += 1;
    }
  }
  for (kind, state) in ATTACHMENTS.iter().zip(&states) {
    // 影像沿用历史口径（索引非空就写、算一项）；录音只在真的合并进了录音时才写、才计。
    if !state.index.is_empty() && (kind.index_always_counts || state.changed) {
      let value = serde_json::to_string(&state.index).map_err(|e| e.to_string())?;
      local
        .set_item(kind.index_key, &value)
        .map_err(|_| t("tools.backup-write-failed"))?;
      count += 1;
    }
  }
  Ok(count)
}

/// 一次读取的字节上限：超过就直接拒绝。
///
/// 备份 JSON、ADIF 日志、QSL 报告都在几百 KB 量级，64 MB 只是兜底 —— 防止用户误选
/// 一个几百 MB 的文件把 wasm 内存整块吃光（读进 `String` 还会再翻一倍）。
const MAX_READ_BYTES: f64 = ham_web_core::backup_merge::MAX_BACKUP_BYTES as f64;

/// 读取文件文本内容（超过 [`MAX_READ_BYTES`] 视为失败）。
pub async fn read_file_text(file: &web_sys::File) -> Option<String> {
  if file.size() > MAX_READ_BYTES {
    return None;
  }
  let blob: web_sys::Blob = file.clone().into();
  wasm_bindgen_futures::JsFuture::from(blob.text())
    .await
    .ok()?
    .as_string()
}

/// 当前浏览器通知权限；浏览器没有通知 API 时返回 `None`。
///
/// 必须先探测：iOS Safari 非主屏 PWA 环境下没有 `window.Notification`，而
/// `Notification::permission()` 的绑定不带 `catch`，直接调用会抛 `ReferenceError` 让 wasm 中止。
pub fn notification_permission() -> Option<web_sys::NotificationPermission> {
  let supported = js_sys::Reflect::has(&window(), &wasm_bindgen::JsValue::from_str("Notification"))
    .unwrap_or(false);
  supported.then(web_sys::Notification::permission)
}

/// 发送浏览器通知（仅在已授予通知权限时生效）。
pub fn notify(title: &str) {
  use web_sys::{Notification, NotificationPermission};
  if notification_permission() != Some(NotificationPermission::Granted) {
    return;
  }
  let _ = Notification::new(title);
}

/// 请求浏览器通知权限。
pub fn request_notify_permission() {
  use web_sys::{Notification, NotificationPermission};
  if notification_permission() == Some(NotificationPermission::Default) {
    let _ = Notification::request_permission();
  }
}

/// 等待 `ms` 毫秒。
pub async fn sleep(ms: u32) {
  let p = js_sys::Promise::new(&mut |resolve, _| {
    let _ = window().set_timeout_with_callback_and_timeout_and_arguments_0(
      &resolve,
      i32::try_from(ms).unwrap_or(i32::MAX),
    );
  });
  let _ = wasm_bindgen_futures::JsFuture::from(p).await;
}

thread_local! {
  /// 防抖槽位：`名称 → (定时器 id, 待触发闭包)`。
  ///
  /// 闭包必须由这里持有 —— `setTimeout` 只拿一个 JS 函数，Rust 侧不留引用的话
  /// 闭包会被立刻释放，回调触发时访问的是已失效的指针。
  static DEBOUNCE_SLOTS: RefCell<HashMap<&'static str, (i32, JsValue)>> =
    RefCell::new(HashMap::new());
}

/// 防抖：`delay_ms` 内的重复调用只保留最后一次（按 `key` 分槽，互不干扰）。
///
/// 用于「输入框每敲一个字符就触发重算」的场景 —— 几何重建、矩量法求解、canvas 重绘
/// 在主线程上是重活，逐键跑会肉眼可见地卡。
///
/// **组件卸载前必须 [`cancel_debounce`]**：定时器回调会在页面销毁后触发，
/// 触碰已释放的响应式信号会直接 panic。
pub fn debounce(key: &'static str, delay_ms: i32, f: impl FnOnce() + 'static) {
  let cb = Closure::once_into_js(f);
  let handle = window()
    .set_timeout_with_callback_and_timeout_and_arguments_0(cb.as_ref().unchecked_ref(), delay_ms);
  DEBOUNCE_SLOTS.with(|slots| {
    let mut slots = slots.borrow_mut();
    if let Some((id, _)) = slots.remove(key) {
      window().clear_timeout_with_handle(id);
    }
    if let Ok(id) = handle {
      slots.insert(key, (id, cb));
    }
  });
}

/// 撤销 `key` 上待触发的防抖任务（组件 `on_cleanup` 里调用）。
pub fn cancel_debounce(key: &'static str) {
  DEBOUNCE_SLOTS.with(|slots| {
    if let Some((id, _)) = slots.borrow_mut().remove(key) {
      window().clear_timeout_with_handle(id);
    }
  });
}

/// 把 `JsValue` 错误转为可读字符串。
pub fn js_error_message(err: &JsValue) -> String {
  if let Some(e) = err.dyn_ref_error() {
    return e;
  }
  if let Some(s) = err.as_string() {
    return s;
  }
  // `DOMException`（IndexedDB / 文件读取失败）不是 `js_sys::Error`：按「有 message 属性」兜底，
  // 否则用户会看到 `JsValue(DOMException ...)` 的 Debug 串。
  js_sys::Reflect::get(err, &"message".into())
    .ok()
    .and_then(|m| m.as_string())
    .filter(|m| !m.is_empty())
    .unwrap_or_else(|| format!("{err:?}"))
}

/// RGBA 像素 → 离屏 canvas → PNG data URL（`rgba.len()` 必须是 `width × height × 4`）。
///
/// 解码页（SSTV / APT / WEFAX / MFSK 图片）共用：`ImageData` 构造失败（长度与尺寸对不上）、取不到 2D 上下文都按字符串错误返回，
/// 不 panic。
pub fn rgba_to_data_url(rgba: &[u8], width: u32, height: u32) -> Result<String, String> {
  let canvas: web_sys::HtmlCanvasElement = document()
    .create_element("canvas")
    .map_err(|e| js_error_message(&e))?
    .unchecked_into();
  canvas.set_width(width);
  canvas.set_height(height);
  let ctx: web_sys::CanvasRenderingContext2d = canvas
    .get_context("2d")
    .map_err(|e| js_error_message(&e))?
    .ok_or_else(|| t("common.canvas-2d-context-not"))?
    .unchecked_into();
  let img = web_sys::ImageData::new_with_u8_clamped_array_and_sh(
    wasm_bindgen::Clamped(rgba),
    width,
    height,
  )
  .map_err(|e| js_error_message(&e))?;
  ctx
    .put_image_data(&img, 0.0, 0.0)
    .map_err(|e| js_error_message(&e))?;
  canvas.to_data_url().map_err(|e| js_error_message(&e))
}

trait DynRefError {
  fn dyn_ref_error(&self) -> Option<String>;
}

impl DynRefError for JsValue {
  fn dyn_ref_error(&self) -> Option<String> {
    use wasm_bindgen::JsCast;
    self
      .dyn_ref::<js_sys::Error>()
      .map(|e| String::from(e.message()))
  }
}

#[cfg(test)]
mod tests {
  use super::{decode_uri_component, encode_uri_component};

  #[test]
  fn decode_round_trips_encode() {
    // 中文、空格、`&` `#` `%`、斜杠都要来回一致：锚点 id 就是这样从地址栏还原的。
    for s in ["awards", "fn-4-1", "天线 & SWR", "a#b%c/d", "İstanbul", ""] {
      assert_eq!(decode_uri_component(&encode_uri_component(s)), s, "{s:?}");
    }
  }

  #[test]
  fn decode_keeps_malformed_input_instead_of_failing() {
    // 地址栏任人输入：孤立的 `%`、半截转义、非十六进制都原样保留。
    assert_eq!(decode_uri_component("100%"), "100%");
    assert_eq!(decode_uri_component("%4"), "%4");
    assert_eq!(decode_uri_component("%zz"), "%zz");
    assert_eq!(decode_uri_component("a%2"), "a%2");
    // 解出来不是合法 UTF-8（孤立的续字节）：整串原样返回，不丢字符。
    assert_eq!(decode_uri_component("%E5%A4"), "%E5%A4");
    // 大小写十六进制都认。
    assert_eq!(decode_uri_component("%e5%a4%a9"), "天");
  }
}
