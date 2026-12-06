//! 现代风的交互编排：路由签名落位 + 按压扩散环。
//!
//! 两件事都不该由页面各自实现：
//!
//! 1. **签名落位**：`#route-content` 上的 `data-sig` / `data-nav-dir` 由这里统一写，
//!    这样 181 条路由（含还没迁移的桥接页）都拿到同一份动作族，样式层只按属性分支；
//! 2. **按压反馈**：用一次事件委托给「所有可点元素」加反馈，而不是给每个组件加一行
//!    `on:pointerdown` —— 后者会让每新增一个控件就漏一次反馈。
//!
//! 降级口径与动效层一致：动效被关（系统偏好 / 设置）时一个节点都不注入，
//! 元素停在浏览器原生的 `:active` 反馈上，不会出现「点下去没反应」或「卡着不消失」。

use std::cell::Cell;

use ham_web_core::interaction::{NavDirection, nav_direction, signature_for};
use leptos::prelude::*;
use wasm_bindgen::JsCast;
use wasm_bindgen::closure::Closure;

use crate::motion::ROUTE_CONTENT_ID;

/// 涟漪节点类名（挂在 `<body>` 上，播完自删）。
const PING_CLASS: &str = "md-ping";

/// 走「扩散环」的可点控件。
///
/// 按钮类带 `:not(:disabled)`：禁用的控件按下去不该有任何反馈（它不会响应，涟漪等于骗人去点）。
/// 勾选 / 开关 / 页签 / 下拉触发器也是设计板里的 `data-act` 控件，同一个环 ——
/// 尺寸小不影响识别，环从落点扩出去反而比「只在本体里闪一下」更清楚。
const RIPPLE_TARGETS: &str = ".md-btn:not(:disabled), .md-chip:not(:disabled), \
                              .md-icon-btn:not(:disabled), .md-page-btn:not(:disabled), \
                              .md-check:not(:disabled), .md-switch:not(:disabled), \
                              .md-tab:not(:disabled), [role=\"combobox\"]:not(:disabled), \
                              .md-dock-item, .md-nav-link, .md-link";

/// 整块可点表面（选项行、目录行、格子）：与控件用**同一个**扩散环。
///
/// 术语卡、题目卡（`.md-qcard`）与内容面板刻意不在列：它们整块不可点击（卡里的按钮自己走
/// `RIPPLE_TARGETS`），闪一圈环等于骗人去点（同一条理由见 `kit.css` 里「术语卡悬停不上抬」
/// 与「题目卡不给悬停装饰」的注释）。
const SURFACE_TARGETS: &str = ".md-opt, .md-dir-item, .md-dir-sub-item, .md-cell";

thread_local! {
  /// 全局按压监听只装一次：根组件重挂（热更新 / 测试里反复挂载）不能叠出多份监听。
  static PRESS_INSTALLED: Cell<bool> = const { Cell::new(false) };
  /// 上一次 `popstate` 的时间戳。外壳与路由过渡都要读它，所以不设「谁消费谁清空」——
  /// 两处各读各的，用一个时间窗口判断这次导航是不是历史回放。
  static LAST_POP_MS: Cell<f64> = const { Cell::new(0.0) };
}

/// 窗口内发生的导航算「历史回放」：`popstate` 先于路由更新触发，两者之间不会隔很久。
const POP_WINDOW_MS: f64 = 400.0;

/// 记录一次历史回放（由外壳的 `popstate` 监听调用）。
pub fn note_history_navigation() {
  LAST_POP_MS.with(|cell| cell.set(js_sys::Date::now()));
}

/// 这次路由变化是否来自浏览器后退 / 前进。
fn is_history_navigation() -> bool {
  LAST_POP_MS.with(|cell| js_sys::Date::now() - cell.get() < POP_WINDOW_MS)
}

/// 把路由签名与换页方向写到 `#route-content`，返回这次的方向。
///
/// `previous` 为 `None`（首屏）时写 `data-nav-dir="initial"`：首屏已经有整页入场编排，
/// 再叠一条换页动画会变成「淡入两次」。
///
/// 签名对两套风格都写：像素风的 `data-sig` 规则全在 `html[data-ui-style="modern"]` 门禁之内，
/// 写了不会有副作用，而桥接页（像素 DOM 跑在现代风外壳里）也必须拿到同一份动作族。
pub fn apply_route_signature(path: &str, previous: Option<&str>) -> NavDirection {
  let direction = nav_direction(previous, path, is_history_navigation());
  let signature = signature_for(path);
  let Some(el) = crate::util::document().get_element_by_id(ROUTE_CONTENT_ID) else {
    return direction;
  };
  let _ = el.set_attribute("data-sig", signature.attr());
  let _ = el.set_attribute("data-nav-dir", direction.attr());
  direction
}

/// 安装全局按压反馈。在根组件里调用一次。
///
/// 监听**无条件装**：所有判断都在回调里现读。曾经在挂载时先查一次动效开关，结果是
/// 「启动时关着动效 → 后来在设置里打开 → 要刷新才有按压反馈」，而回调里又写着同一个
/// 判断 —— 两处口径互相矛盾，只有一个是对的。
pub fn install_press_feedback() {
  if PRESS_INSTALLED.with(|flag| flag.replace(true)) {
    return;
  }
  let Some(doc) = web_sys::window().and_then(|w| w.document()) else {
    return;
  };
  // 偏好在这里取一次：事件回调跑在反应式所有者之外，在里面 `expect_context` 会直接 panic，
  // 而且那一下 panic 会把同一个指针序列上的 click / 导航一起带走。`DisplayPrefs` 是 `Copy`，
  // 捕获进闭包后仍然读得到「切换风格后的当前值」。
  let prefs = crate::theme::use_display_prefs();
  let on_press = Closure::<dyn Fn(web_sys::PointerEvent)>::new(move |ev: web_sys::PointerEvent| {
    // 像素风不播这套反馈（它的按压是 `steps()` 的 2px 下沉）。每次事件现读：`DisplayPrefs`
    // 是 `Copy`，切到现代风后不必重新装监听，下一次按下就生效。
    // 这里不能用 `motion_allowed()` —— 它每次同步读 localStorage，而 `pointerdown` 是
    // 高频路径；信号里已经是同一个偏好的活值。
    if !prefs.is_modern_at_mount()
      || !crate::motion::system_allows_motion()
      || !prefs.pixel_motion_now()
    {
      return;
    }
    if ev.button() != 0 {
      return;
    }
    let Some(target) = ev
      .target()
      .and_then(|t| t.dyn_into::<web_sys::Element>().ok())
    else {
      return;
    };
    if first_match(&target, RIPPLE_TARGETS).is_some()
      || first_match(&target, SURFACE_TARGETS).is_some()
    {
      spawn_ping(&ev);
    }
  });
  let _ = doc.add_event_listener_with_callback("pointerdown", on_press.as_ref().unchecked_ref());
  // 闭包必须活得和文档一样久：注册进 DOM 的监听不会自己悬垂，但 Rust 侧一旦 drop
  // 回调指针就失效了。
  on_press.forget();
}

/// 在目标自身及其祖先里找第一个命中 `selector` 的元素。
fn first_match(target: &web_sys::Element, selector: &str) -> Option<web_sys::Element> {
  target.closest(selector).ok().flatten()
}

/// 扩散环：按视口坐标挂在 `<body>` 上，一圈 1px 蓝环从 12px 扩到 120px 后自删。
///
/// 不注入宿主内部：宿主可能是带 `overflow: hidden` 的按钮 / 芯片，环会被裁在小方块里，
/// 那正是设计板里没有的「点状涟漪」。`position: fixed` 也不受页面滚动与裁剪影响。
fn spawn_ping(ev: &web_sys::PointerEvent) {
  let Some(doc) = web_sys::window().and_then(|w| w.document()) else {
    return;
  };
  let Some(body) = doc.body() else {
    return;
  };
  let Ok(span) = doc.create_element("span") else {
    return;
  };
  let _ = span.set_attribute("aria-hidden", "true");
  span.set_class_name(PING_CLASS);
  let _ = span.set_attribute(
    "style",
    &format!("left:{}px;top:{}px", ev.client_x(), ev.client_y()),
  );
  if body.append_child(&span).is_err() {
    return;
  }
  set_timeout(
    move || {
      span.remove();
    },
    // 时长读 `--md-dur-scan`（`presence::scan_ms`），与 CSS 动画同源。
    std::time::Duration::from_millis(crate::presence::scan_ms()),
  );
}
