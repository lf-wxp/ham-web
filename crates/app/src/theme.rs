//! 明暗主题：`light` / `dark` / `system`，持久化到 `localStorage["theme"]`；
//! 以及显示偏好：「界面风格」（像素 / 现代）、「配色方案」「像素动效」「易读字体」
//! 「背景网格」「动态背景」与「页面自测题」。
//!
//! 界面风格 / 配色方案 / 像素动效 / 易读字体 / 背景网格偏好以 `<html>` 上的 `data-*` 属性落地
//! （见 `style/pixel/`），CSS 一处响应，不需要组件各自订阅信号；「动态背景」（`ui:liveBg`）
//! 只存偏好信号，生效档位由 `kit_modern::LiveBackground` 结合环境写到 `<html data-live-bg>`；
//! 「页面自测题」不挂 CSS，由 `TopicQuiz` 订阅信号决定是否渲染。
//! 上面可由内联脚本判定的属性由 `index.html` 首屏前先写一遍，避免闪烁。
//!
//! 配色方案与明暗是**正交**的两个选择：方案决定色相（经典 / 森林 / 海洋……），
//! 明暗决定亮度，每个方案都有亮 / 暗两套（见 `ham_web_core::color_scheme`）。

use std::cell::{Cell, RefCell};
use std::rc::Rc;

use ham_web_core::color_scheme;
use ham_web_core::live_bg::LiveBgPref;
use ham_web_core::saved_state::keys;
use ham_web_core::ui_style::UiStyle;
use leptos::prelude::*;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::JsValue;
use wasm_bindgen::closure::Closure;

use crate::util::{document, storage, window};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Theme {
  Light,
  Dark,
  System,
}

impl Theme {
  pub fn parse(s: &str) -> Self {
    match s {
      "light" => Self::Light,
      "dark" => Self::Dark,
      _ => Self::System,
    }
  }

  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Light => "light",
      Self::Dark => "dark",
      Self::System => "system",
    }
  }
}

/// 主题上下文。
#[derive(Clone, Copy)]
pub struct ThemeCtx {
  theme: RwSignal<Theme>,
  dark: RwSignal<bool>,
  /// 显示偏好上下文：主题揭示要读已加载的「像素动效」开关，不在点击回调里读 `localStorage`。
  prefs: DisplayPrefs,
}

impl ThemeCtx {
  /// 用户选择的主题模式（含「跟随系统」）。与 [`Self::is_dark`] 不同：后者是实际生效的明暗。
  pub fn mode(self) -> Theme {
    self.theme.get()
  }

  /// 当前实际是否为深色。
  pub fn is_dark(self) -> bool {
    self.dark.get()
  }

  /// 设置并持久化主题。
  ///
  /// 现代风下实际明暗发生变化且动效开启时，通过 View Transitions 从触发点圆形揭示新主题
  /// （见 [`start_theme_reveal`]）；其余情况（像素风、动效关闭、没有实际明暗变化）同步落地。
  pub fn set(self, theme: Theme) {
    storage::set(keys::THEME, theme.as_str());
    self.switch(theme);
  }

  /// 应用主题：实际明暗变了就按现代风动效揭示，否则直接换。
  ///
  /// 每次调用都会推进切换代次：上一次尚未兑现的 View Transition 回调随之作废，
  /// 连续点选时只有最后一次落地，不会出现旧回调覆盖新状态。
  fn switch(self, theme: Theme) {
    let dark = resolve_dark(theme);
    let Some(prev) = self.dark.try_get_untracked() else {
      return;
    };
    let seq = SWITCH_SEQ.with(|cell| {
      let next = cell.get().wrapping_add(1);
      cell.set(next);
      next
    });
    let update = move || {
      apply_dark(dark);
      self.theme.set(theme);
      self.dark.set(dark);
    };
    if dark == prev || !theme_reveal_allowed(self.prefs) {
      // 同步落地也要清掉上一轮可能残留的揭示变量：被代次作废的揭示不会自己清理。
      clear_reveal_vars();
      update();
      return;
    }
    start_theme_reveal(seq, update);
  }
}

fn system_dark() -> bool {
  window()
    .match_media("(prefers-color-scheme: dark)")
    .ok()
    .flatten()
    .is_some_and(|m| m.matches())
}

fn resolve_dark(theme: Theme) -> bool {
  match theme {
    Theme::Dark => true,
    Theme::Light => false,
    Theme::System => system_dark(),
  }
}

/// 把明暗写到 `<html>`（class + `color-scheme`）并同步状态栏颜色。
fn apply_dark(dark: bool) {
  if let Some(root) = document().document_element() {
    let _ = root.class_list().toggle_with_force("dark", dark);
    if let Some(el) = root.dyn_ref::<web_sys::HtmlElement>() {
      let _ = el
        .style()
        .set_property("color-scheme", if dark { "dark" } else { "light" });
    }
  }
  sync_theme_color();
}

fn apply(theme: Theme) -> bool {
  let dark = resolve_dark(theme);
  apply_dark(dark);
  dark
}

// 主题切换动效的代次：连续切换时旧回调作废，只让最后一次落地。
thread_local! {
  static SWITCH_SEQ: Cell<u64> = const { Cell::new(0) };
  /// 最近一次 `pointerdown` 的视口坐标与时间戳（毫秒）：圆形揭示从点击处展开。
  static POINTER_DOWN: Cell<(f64, f64, f64)> = const { Cell::new((0.0, 0.0, 0.0)) };
  static POINTER_TRACKING: Cell<bool> = const { Cell::new(false) };
}

/// 现代风主题切换动效的开关：现代风 + 动效未被系统偏好或设置关闭。
///
/// 读已加载的 `pixel_motion_now` 信号与系统媒体查询，不在点击回调里同步读 `localStorage`
/// （见 `motion.rs` 的 `motion_allowed` 注释）。
fn theme_reveal_allowed(prefs: DisplayPrefs) -> bool {
  DisplayPrefs::style_is_modern_dom()
    && prefs.pixel_motion_now()
    && crate::motion::system_allows_motion()
}

/// 记录最近一次按下位置（现代风主题切换的圆形原点）。
///
/// 挂在 `document` 上、只装一次并活到页面卸载，与按压反馈的全局监听同一模式。
fn install_pointer_tracking() {
  if POINTER_TRACKING.with(|flag| flag.replace(true)) {
    return;
  }
  let Some(doc) = web_sys::window().and_then(|w| w.document()) else {
    return;
  };
  let on_down = Closure::<dyn Fn(web_sys::PointerEvent)>::new(move |ev: web_sys::PointerEvent| {
    POINTER_DOWN.with(|cell| {
      cell.set((
        f64::from(ev.client_x()),
        f64::from(ev.client_y()),
        js_sys::Date::now(),
      ));
    });
  });
  let _ = doc.add_event_listener_with_callback("pointerdown", on_down.as_ref().unchecked_ref());
  on_down.forget();
}

/// 圆形揭示的原点：优先用刚刚按下的指针位置，其次当前焦点控件中心，最后视口中心。
fn switch_origin() -> (f64, f64) {
  const POINTER_FRESH_MS: f64 = 600.0;
  let now = js_sys::Date::now();
  if let Some((x, y)) = POINTER_DOWN.with(|cell| {
    let (x, y, at) = cell.get();
    (at > 0.0 && now - at <= POINTER_FRESH_MS).then_some((x, y))
  }) {
    return (x, y);
  }
  if let Some(rect) = document()
    .active_element()
    .map(|el| el.get_bounding_client_rect())
    .filter(|r| r.width() > 0.0 && r.height() > 0.0)
  {
    return (
      rect.left() + rect.width() / 2.0,
      rect.top() + rect.height() / 2.0,
    );
  }
  let (w, h) = viewport_size();
  (w / 2.0, h / 2.0)
}

fn viewport_size() -> (f64, f64) {
  let win = window();
  let w = win
    .inner_width()
    .ok()
    .and_then(|v| v.as_f64())
    .unwrap_or(1280.0);
  let h = win
    .inner_height()
    .ok()
    .and_then(|v| v.as_f64())
    .unwrap_or(800.0);
  (w.max(1.0), h.max(1.0))
}

/// 把揭示原点与半径写到 `<html>` 的 `--md-theme-*`，供 `::view-transition-new(root)` 读取。
fn set_reveal_vars() {
  let (x, y) = switch_origin();
  let (w, h) = viewport_size();
  let radius = x.max(w - x).max(0.0).hypot(y.max(h - y).max(0.0)).ceil() + 2.0;
  if let Some(root) = document().document_element()
    && let Some(el) = root.dyn_ref::<web_sys::HtmlElement>()
  {
    let style = el.style();
    let _ = style.set_property("--md-theme-x", &format!("{x:.0}px"));
    let _ = style.set_property("--md-theme-y", &format!("{y:.0}px"));
    let _ = style.set_property("--md-theme-r", &format!("{radius:.0}px"));
  }
}

fn clear_reveal_vars() {
  if let Some(root) = document().document_element()
    && let Some(el) = root.dyn_ref::<web_sys::HtmlElement>()
  {
    let style = el.style();
    let _ = style.remove_property("--md-theme-x");
    let _ = style.remove_property("--md-theme-y");
    let _ = style.remove_property("--md-theme-r");
  }
}

/// 主题切换的落地回调槽：View Transition 回调与同步回退共用，保证只执行一次。
type SwitchSlot = Rc<RefCell<Option<Box<dyn FnOnce()>>>>;

/// 发起一次现代风的主题圆形揭示：旧主题快照保持，新主题从触发点向外扩散。
///
/// 浏览器不支持 View Transitions 或调用失败时直接执行 `update`，功能不受影响。
/// `seq` 是本次切换的代次：连续切换时旧回调发现代次变化就直接放弃。
fn start_theme_reveal(seq: u64, update: impl FnOnce() + 'static) {
  let doc = document();
  let start = js_sys::Reflect::get(&doc, &JsValue::from_str("startViewTransition"))
    .ok()
    .and_then(|v| v.dyn_into::<js_sys::Function>().ok());
  let Some(start) = start else {
    update();
    return;
  };
  set_reveal_vars();
  let slot: SwitchSlot = Rc::new(RefCell::new(Some(Box::new(update))));
  let queued = Rc::clone(&slot);
  let callback = Closure::once_into_js(move || {
    if SWITCH_SEQ.with(Cell::get) != seq {
      return;
    }
    if let Some(run) = queued.borrow_mut().take() {
      run();
    }
  });
  match start.call1(&doc, &callback) {
    Ok(transition) => {
      let finished = js_sys::Reflect::get(&transition, &JsValue::from_str("finished"))
        .ok()
        .and_then(|v| v.dyn_into::<js_sys::Promise>().ok());
      if let Some(finished) = finished {
        wasm_bindgen_futures::spawn_local(async move {
          let _ = wasm_bindgen_futures::JsFuture::from(finished).await;
          if SWITCH_SEQ.with(Cell::get) == seq {
            clear_reveal_vars();
          }
        });
      }
    }
    Err(_) => {
      clear_reveal_vars();
      if let Some(run) = slot.borrow_mut().take() {
        run();
      }
    }
  }
}

/// 把 `<meta name="theme-color">` 对齐到当前顶栏底色。
///
/// iOS Safari 用它给页面上方的状态栏 / 工具栏区域着色；静态值跟不上站内切换的明暗与配色方案，
/// 那一条就会和顶栏断开（例如系统浅色、站内深色时露出浅色带）。读计算样式而不是硬编码，
/// 新增方案时不用再改这里。
///
/// 读 `<body>` 而不是 `<html>`：现代风把 `--card` 等语义色重映射在 `body` 上
/// （`style/modern/legacy-utilities.css`），读 `<html>` 拿到的永远是像素色板；像素风下
/// body 继承 html，读哪个结果相同。现代风的顶栏与页面同底，取页面底色 `--md-bg`。
fn sync_theme_color() {
  let Some(body) = document().body() else {
    return;
  };
  let var = if DisplayPrefs::style_is_modern_dom() {
    "--md-bg"
  } else {
    "--card"
  };
  let Some(color) = window()
    .get_computed_style(&body)
    .ok()
    .flatten()
    .and_then(|s| s.get_property_value(var).ok())
    .map(|v| v.trim().to_owned())
    .filter(|v| !v.is_empty())
  else {
    return;
  };
  let meta = match document().query_selector(r#"meta[name="theme-color"]"#) {
    Ok(Some(el)) => el,
    _ => {
      let Ok(el) = document().create_element("meta") else {
        return;
      };
      let _ = el.set_attribute("name", "theme-color");
      if let Some(head) = document().head() {
        let _ = head.append_child(&el);
      }
      el
    }
  };
  let _ = meta.set_attribute("content", &color);
}

/// 把「像素动效」偏好写到 `<html data-pixel-motion>`：`off` 时 CSS 把所有动画降为静态帧。
fn apply_pixel_motion(on: bool) {
  if let Some(root) = document().document_element() {
    let _ = root.set_attribute("data-pixel-motion", if on { "on" } else { "off" });
  }
}

/// 把「易读字体」偏好写到 `<html data-readable-font>`：`on` 时正文切回抗锯齿字体。
fn apply_readable_font(on: bool) {
  if let Some(root) = document().document_element() {
    let _ = root.set_attribute("data-readable-font", if on { "on" } else { "off" });
  }
}

/// 把「背景网格」偏好写到 `<html data-bg-grid>`：`on` 时页面底色铺点阵与 24px 正交网格。
fn apply_bg_grid(on: bool) {
  if let Some(root) = document().document_element() {
    let _ = root.set_attribute("data-bg-grid", if on { "on" } else { "off" });
  }
}

/// 把界面风格写到 `<html data-ui-style>`：两套设计系统的开关（见 `docs/ui/decisions.md`）。
fn apply_ui_style(style: UiStyle) {
  if let Some(root) = document().document_element() {
    let _ = root.set_attribute("data-ui-style", style.as_str());
  }
}

/// 把配色方案写到 `<html data-scheme>`：`schemes.css` 里按它选择变量块（经典方案没有块，沿用 `tokens.css`）。
fn apply_scheme(id: &str) {
  if let Some(root) = document().document_element() {
    let _ = root.set_attribute("data-scheme", id);
  }
  sync_theme_color();
}

/// 「像素动效」当前是否开启（缺省开启）。
///
/// 直接读存储而不是读信号：`motion::motion_allowed` 在组件树之外也会被调用。
pub(crate) fn pixel_motion_enabled() -> bool {
  storage::get(keys::PIXEL_MOTION).as_deref() != Some("off")
}

/// 显示偏好上下文：界面风格 / 配色方案 / 像素动效 / 易读字体 / 背景网格 / 动态背景 / 页面自测题。
#[derive(Clone, Copy)]
pub struct DisplayPrefs {
  pixel_motion: RwSignal<bool>,
  readable_font: RwSignal<bool>,
  bg_grid: RwSignal<bool>,
  live_bg: RwSignal<LiveBgPref>,
  topic_quiz: RwSignal<bool>,
  scheme: RwSignal<&'static str>,
  ui_style: RwSignal<UiStyle>,
}

impl DisplayPrefs {
  /// 当前界面风格（像素 / 现代）。
  ///
  /// **会订阅信号**：只在 `view!` 的属性闭包 / `move ||` 里调用；组件体里做派发要用
  /// [`Self::is_modern_at_mount`]。
  pub fn ui_style(self) -> UiStyle {
    self.ui_style.get()
  }

  /// 是否现代风格。调用约束同 [`Self::ui_style`]。
  ///
  /// `#[track_caller]` 只为排障：dev 构建里误在跟踪上下文之外调用时，Leptos 报的是
  /// 「读信号的那一行」，加了它才会报到真正的调用点。
  #[track_caller]
  pub fn is_modern(self) -> bool {
    self.ui_style.get().is_modern()
  }

  /// 构造期求值一次的风格判断，**不订阅信号**。
  ///
  /// 组件体里的 `if is_modern() { return 现代实现 }` 在 Leptos 里本来就只跑一次：订阅不会让
  /// 它重渲染，只会在 dev 构建里记一条「在跟踪上下文之外读信号」的告警。真正让组件体重新执行
  /// 的是切换路径本身 —— `MainContent` 用两个根元素类型不同的分支重建整棵路由子树。
  pub fn is_modern_at_mount(self) -> bool {
    self.ui_style.get_untracked().is_modern()
  }

  /// 当前界面风格（**不依赖响应式上下文**）。
  ///
  /// 给「在根 Owner 之外运行的普通闭包」用：那里 `use_display_prefs()` 没有上下文，
  /// 会直接 panic。读 `<html data-ui-style>` 是同一事实来源（`apply` 时写入），
  /// 只是不需要上下文。页面与组件不要直接用，走 `kit::is_modern()`。
  #[must_use]
  pub fn style_is_modern_dom() -> bool {
    web_sys::window()
      .and_then(|w| w.document())
      .and_then(|d| d.document_element())
      .and_then(|el| el.get_attribute("data-ui-style"))
      .is_some_and(|v| v == "modern")
  }

  /// 设置并持久化界面风格。
  ///
  /// 与 [`Self::set_scheme`] 同理：先改 `<html>` 属性、后写信号 —— 订阅者在被唤醒时
  /// 读到的已经是新风格的 DOM 状态，不会出现「组件已按新风格渲染、属性还是旧的」的一帧。
  pub fn set_ui_style(self, style: UiStyle) {
    storage::set(keys::UI_STYLE, style.as_str());
    apply_ui_style(style);
    self.ui_style.set(style);
    // 风格换了，状态栏颜色的来源变量也换了（`--card` ↔ `--md-bg`）。
    sync_theme_color();
  }

  /// 当前配色方案的 id（始终是方案表里存在的一个）。
  pub fn scheme(self) -> &'static str {
    self.scheme.get()
  }

  /// 设置并持久化配色方案；不认识的 id 回退默认方案。
  ///
  /// 先改 `<html>` 属性、后写信号：订阅者（如 3D 方向图要重读 `--primary`）被唤醒时，
  /// 读到的已经是新方案的颜色。
  pub fn set_scheme(self, id: &str) {
    let id = color_scheme::resolve(id).id;
    storage::set(keys::COLOR_SCHEME, id);
    apply_scheme(id);
    self.scheme.set(id);
  }

  /// 像素动效是否开启。
  pub fn pixel_motion(self) -> bool {
    self.pixel_motion.get()
  }

  /// 像素动效偏好（**不订阅**）：给事件回调这类没有响应式上下文的地方现读。
  ///
  /// 与 [`Self::pixel_motion`] 的区别只在「订阅 / 不订阅」：回调里订阅既不会带来
  /// 重渲染，还会在 dev 构建刷一条「在跟踪上下文之外读信号」。
  pub fn pixel_motion_now(self) -> bool {
    self.pixel_motion.get_untracked()
  }

  /// 易读字体是否开启。
  pub fn readable_font(self) -> bool {
    self.readable_font.get()
  }

  /// 设置并持久化「像素动效」。
  ///
  /// 已经挂上的滚动浮现观察器不会因此重建；下次刷新或路由切换后才完全生效，
  /// CSS 侧的静态降级则是即时的。
  pub fn set_pixel_motion(self, on: bool) {
    storage::set(keys::PIXEL_MOTION, if on { "on" } else { "off" });
    apply_pixel_motion(on);
    self.pixel_motion.set(on);
  }

  /// 设置并持久化「易读字体」。
  pub fn set_readable_font(self, on: bool) {
    storage::set(keys::READABLE_FONT, if on { "on" } else { "off" });
    apply_readable_font(on);
    self.readable_font.set(on);
  }

  /// 背景网格是否开启。
  pub fn bg_grid(self) -> bool {
    self.bg_grid.get()
  }

  /// 设置并持久化「背景网格」。
  pub fn set_bg_grid(self, on: bool) {
    storage::set(keys::BG_GRID, if on { "on" } else { "off" });
    apply_bg_grid(on);
    self.bg_grid.set(on);
  }

  /// 动态背景偏好（**会订阅信号**）：只在 `view!` 属性闭包 / `move ||` 里调用。
  pub fn live_bg(self) -> LiveBgPref {
    self.live_bg.get()
  }

  /// 动态背景偏好（**不订阅**）：给事件回调等没有响应式上下文的地方现读。
  pub fn live_bg_now(self) -> LiveBgPref {
    self.live_bg.get_untracked()
  }

  /// 设置并持久化「动态背景」。
  ///
  /// 生效档位由 `kit_modern::LiveBackground` 结合设备、电量与环境写到 `<html data-live-bg>`；
  /// 这里只存偏好与通知控制器重算。
  pub fn set_live_bg(self, pref: LiveBgPref) {
    storage::set(keys::LIVE_BG, pref.as_str());
    self.live_bg.set(pref);
  }

  /// 页面自测题是否开启。
  pub fn topic_quiz(self) -> bool {
    self.topic_quiz.get()
  }

  /// 页面自测题偏好（**不订阅**）：给异步取题任务这类没有响应式上下文的地方现读。
  pub fn topic_quiz_now(self) -> bool {
    self.topic_quiz.get_untracked()
  }

  /// 设置并持久化「页面自测题」。
  pub fn set_topic_quiz(self, on: bool) {
    storage::set(keys::TOPIC_QUIZ, if on { "on" } else { "off" });
    self.topic_quiz.set(on);
  }
}

/// 切到现代风时应当顺带采用的明暗；没有默认建议时返回 `None`。
///
/// 现代风的签名外观是深色电波（`style/modern/tokens.css` 的 `.dark` 块）。这里只在
/// localStorage **没有任何 `theme` 记录**时才代选一次深色：即「从未手动动过明暗开关」的
/// 用户首次切现代风，给一个深色签名外观。一旦用户显式选过（浅色 / 深色 / 跟随系统），
/// `theme` 键就存在了，这里返回 `None` 尊重既有选择。
/// 「从未选过」默认是跟随系统，所以系统为浅色的这类用户会被临时替成深色 —— 这是首屏的
/// 有意取舍，用户随后可在设置里改回；不要把它理解成「不覆盖跟随系统」。
pub fn style_defaults_theme(style: UiStyle) -> Option<Theme> {
  (style.is_modern() && storage::get(keys::THEME).is_none()).then_some(Theme::Dark)
}

/// 读取显示偏好上下文。
pub fn use_display_prefs() -> DisplayPrefs {
  expect_context::<DisplayPrefs>()
}

/// 初始化主题并提供上下文。
pub fn provide_theme() {
  let pixel_motion = pixel_motion_enabled();
  let readable_font = storage::get(keys::READABLE_FONT).as_deref() == Some("on");
  let bg_grid = storage::get(keys::BG_GRID).as_deref() == Some("on");
  let live_bg = LiveBgPref::parse(&storage::get(keys::LIVE_BG).unwrap_or_default());
  let topic_quiz = storage::get(keys::TOPIC_QUIZ).as_deref() != Some("off");
  let scheme = color_scheme::resolve(&storage::get(keys::COLOR_SCHEME).unwrap_or_default()).id;
  let ui_style = UiStyle::parse(&storage::get(keys::UI_STYLE).unwrap_or_default());
  apply_pixel_motion(pixel_motion);
  apply_readable_font(readable_font);
  apply_bg_grid(bg_grid);
  apply_scheme(scheme);
  apply_ui_style(ui_style);
  let prefs = DisplayPrefs {
    pixel_motion: RwSignal::new(pixel_motion),
    readable_font: RwSignal::new(readable_font),
    bg_grid: RwSignal::new(bg_grid),
    live_bg: RwSignal::new(live_bg),
    topic_quiz: RwSignal::new(topic_quiz),
    scheme: RwSignal::new(scheme),
    ui_style: RwSignal::new(ui_style),
  };
  provide_context(prefs);

  let stored = storage::get(keys::THEME).map_or(Theme::System, |s| Theme::parse(&s));
  let ctx = ThemeCtx {
    theme: RwSignal::new(stored),
    dark: RwSignal::new(apply(stored)),
    prefs,
  };
  install_pointer_tracking();

  if let Ok(Some(mql)) = window().match_media("(prefers-color-scheme: dark)") {
    let on_change = Closure::<dyn Fn()>::new(move || {
      if let Some(theme) = ctx.theme.try_get_untracked() {
        // 跟随系统时系统明暗变化也走同一套切换（现代风圆形揭示、其余直接换）。
        ctx.switch(theme);
      }
    });
    let _ = mql.add_event_listener_with_callback("change", on_change.as_ref().unchecked_ref());
    let guard = SendWrapper::new((mql, on_change));
    on_cleanup(move || {
      let (mql, cb) = guard.take();
      let _ = mql.remove_event_listener_with_callback("change", cb.as_ref().unchecked_ref());
    });
  }
  provide_context(ctx);
}

pub fn use_theme() -> ThemeCtx {
  expect_context::<ThemeCtx>()
}

/// 读取主题 CSS 变量并解析成 sRGB 分量（`0.0..=1.0`）。
///
/// 借一个 1×1 的 2D canvas 把颜色真正**光栅化**成 sRGB：`fillStyle` 的字符串序列化对
/// 现代色彩空间（`oklch()` / `color(display-p3)` 等）会按原空间返回，直接解析字符串会
/// 失败；而 `getImageData` 读到的是浏览器已完成色彩空间转换后的 sRGB 分量，因此能覆盖
/// 所有 CSS 颜色写法，让 WebGL 画布与页面配色严丝合缝，不依赖硬编码。
///
/// 变量不存在或无法解析时返回 `None`，由调用方回退到静态色值。
#[must_use]
pub fn resolve_theme_color(name: &str) -> Option<(f32, f32, f32)> {
  let root = document().document_element()?;
  let computed = window().get_computed_style(&root).ok()??;
  let raw = computed.get_property_value(name).ok()?;
  let raw = raw.trim();
  if raw.is_empty() {
    return None;
  }
  let probe: web_sys::HtmlCanvasElement =
    document().create_element("canvas").ok()?.dyn_into().ok()?;
  probe.set_width(1);
  probe.set_height(1);
  let ctx: web_sys::CanvasRenderingContext2d = probe.get_context("2d").ok()??.dyn_into().ok()?;
  // 先写入一个哨兵色并取像素：若 `raw` 无法解析，`set_fill_style_str` 会静默忽略，
  // 光栅化出的仍是哨兵色，据此判定失败。
  ctx.set_fill_style_str("#010203");
  ctx.fill_rect(0.0, 0.0, 1.0, 1.0);
  ctx.set_fill_style_str(raw);
  ctx.fill_rect(0.0, 0.0, 1.0, 1.0);
  let px = ctx.get_image_data(0.0, 0.0, 1.0, 1.0).ok()?.data();
  if px.len() < 4 {
    return None;
  }
  let (r, g, b) = (px[0], px[1], px[2]);
  if (r, g, b) == (1, 2, 3) {
    return None;
  }
  Some((
    f32::from(r) / 255.0,
    f32::from(g) / 255.0,
    f32::from(b) / 255.0,
  ))
}
