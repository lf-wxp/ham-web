//! 现代风「静默频段」动态背景：固定装饰层 + 档位控制器。
//!
//! 画面在 `style/modern/kit/105-live-bg.css`（静态星空与地球地平线（含经线）、导航下方的波段标尺与调谐游标、
//! 地平线上的灰线晨昏光斑、呼吸星点、绕地轨道卫星与拖尾、椭圆第二轨道、三条电离层弧线、主弧亮迹与弧顶反射节点、
//! 瀑布扫描、地平线上方两圈信标脉冲与台站光点 / CQ 电报灯、高空 CQ 信标灯、偶发流星），
//! 档位规则在 `ham_web_core::live_bg`（纯逻辑 + 单测）。这里只做三件事：
//! 1. 采集浏览器环境（系统减弱动效 / 站内动效降级 / 省流 / 电池 / 手持设备）与用户偏好，
//!    把实际档位写到 `<html data-live-bg>`，CSS 一处响应；首页路由另写 `data-live-bg-quiet="home"`；
//! 2. 页面不可见时挂 `data-live-bg-paused` 暂停循环，切回可见摘掉；
//! 3. 换页时写一次 `data-live-bg-burst`，让背景从台站锚点放一圈一次性信标脉冲。
//!
//! 不用 rAF、不用定时器：环境不变就不占主线程；只在事件（媒体查询、电池、连接、可见性、偏好）到来时重算。
//! 组件只挂在现代风（`app/mod.rs` 按风格分支），卸载（切回像素风）时摘掉属性与全部监听。
//! 做题页（`body[data-page-mode]`）与打印、系统减少动态效果由 CSS 直接不显示这一层；浅色照常画
//! （CSS 提亮墨线），换页脉冲在静默 / 首页 / 做题页 / 像素风下不写（首页与做题页按目的地路由提前判掉）。
//! 首页首屏自带可交互传播模拟（轨道环 / 电离层弧线 / 信标脉冲），动态背景在首页收起与示意同构的层，
//! 只留星空、呼吸星点与地球地平线。

use std::cell::{Cell, RefCell};
use std::rc::Rc;

use ham_web_core::live_bg::{
  LOW_BATTERY_LEVEL, LiveBgEnv, LiveBgTier, is_slow_network, resolve_tier,
};
use leptos::prelude::*;
use leptos_router::hooks::use_location;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::JsValue;
use wasm_bindgen::closure::Closure;

use crate::theme::{DisplayPrefs, use_display_prefs};
use crate::util::{document, window};

const TIER_ATTR: &str = "data-live-bg";
const PAUSED_ATTR: &str = "data-live-bg-paused";
/// 换页脉冲的一次性触发属性：CSS 看到它就把 `.md-live-burst` 播一遍。
const BURST_ATTR: &str = "data-live-bg-burst";
/// 首页收起属性：首屏自带传播模拟，CSS 据此收起与示意同构的层。
const QUIET_ATTR: &str = "data-live-bg-quiet";
const REDUCED_QUERY: &str = "(prefers-reduced-motion: reduce)";
/// 移动 / 平板：无悬停的粗指针，或窄视口（与 `docs/ui/modern.md` 的外壳断点 768 同值）。
const HANDHELD_QUERY: &str = "(hover: none) and (pointer: coarse), (max-width: 767px)";

fn media_matches(query: &str) -> bool {
  window()
    .match_media(query)
    .ok()
    .flatten()
    .is_some_and(|list| list.matches())
}

/// 媒体查询监听：变更时回调；随组件卸载在 `on_cleanup` 里摘掉。
struct MediaGuard {
  list: web_sys::MediaQueryList,
  handler: Closure<dyn Fn()>,
}

impl MediaGuard {
  fn watch(query: &str, on_change: impl Fn(bool) + 'static) -> Option<Self> {
    let list = window().match_media(query).ok().flatten()?;
    let list_for_cb = list.clone();
    let handler = Closure::<dyn Fn()>::new(move || on_change(list_for_cb.matches()));
    let _ = list.add_event_listener_with_callback("change", handler.as_ref().unchecked_ref());
    Some(Self { list, handler })
  }

  fn dispose(self) {
    let _ = self
      .list
      .remove_event_listener_with_callback("change", self.handler.as_ref().unchecked_ref());
  }
}

/// 电池监听（`navigator.getBattery()`；Chromium 有，Safari / Firefox 没有，读不到就不建）。
struct BatteryGuard {
  manager: JsValue,
  on_level: Closure<dyn Fn()>,
  on_charging: Closure<dyn Fn()>,
}

impl BatteryGuard {
  fn dispose(self) {
    if let Ok(target) = self.manager.dyn_into::<web_sys::EventTarget>() {
      let _ = target
        .remove_event_listener_with_callback("levelchange", self.on_level.as_ref().unchecked_ref());
      let _ = target.remove_event_listener_with_callback(
        "chargingchange",
        self.on_charging.as_ref().unchecked_ref(),
      );
    }
  }
}

/// 网络连接监听（`navigator.connection` 的 `change`）：省流 / 有效连接类型变化时重算档位。
struct ConnectionGuard {
  target: web_sys::EventTarget,
  handler: Closure<dyn Fn()>,
}

impl ConnectionGuard {
  fn dispose(self) {
    let _ = self
      .target
      .remove_event_listener_with_callback("change", self.handler.as_ref().unchecked_ref());
  }
}

/// 取 `navigator.connection`（对象才可用；Safari / Firefox 没有该接口时返回 `None`）。
fn connection_value() -> Option<JsValue> {
  let nav = window().navigator();
  let connection = js_sys::Reflect::get(&nav, &"connection".into()).ok()?;
  connection.is_object().then_some(connection)
}

/// `navigator.connection` 的省流量 / 有效连接类型；接口不存在（Safari / Firefox）按「没开、不慢」。
fn read_connection(env: &mut LiveBgEnv, connection: &JsValue) {
  env.save_data = js_sys::Reflect::get(connection, &"saveData".into())
    .ok()
    .and_then(|v| v.as_bool())
    .unwrap_or(false);
  let effective_type = js_sys::Reflect::get(connection, &"effectiveType".into())
    .ok()
    .and_then(|v| v.as_string())
    .unwrap_or_default();
  env.slow_network = is_slow_network(&effective_type);
}

/// 把电池状态写进环境：未插电即「在电池上」，电量不高于阈值再算「低电量」。
fn read_battery(env: &Rc<RefCell<LiveBgEnv>>, manager: &JsValue) {
  let charging = js_sys::Reflect::get(manager, &"charging".into())
    .ok()
    .and_then(|v| v.as_bool())
    .unwrap_or(true);
  let level = js_sys::Reflect::get(manager, &"level".into())
    .ok()
    .and_then(|v| v.as_f64());
  let mut state = env.borrow_mut();
  state.battery_powered = !charging;
  state.battery_low = !charging && level.is_some_and(|l| l <= LOW_BATTERY_LEVEL);
}

/// 只写实际生效的档位属性；值没变就不碰 DOM（避免无意义的重算样式）。
fn set_tier(tier: LiveBgTier) {
  let Some(root) = document().document_element() else {
    return;
  };
  if root.get_attribute(TIER_ATTR).as_deref() == Some(tier.as_str()) {
    return;
  }
  let _ = root.set_attribute(TIER_ATTR, tier.as_str());
  // 进静默档时把换页脉冲的触发属性一并摘掉，之后恢复完整档不会再补播一次旧脉冲。
  if tier == LiveBgTier::Static {
    let _ = root.remove_attribute(BURST_ATTR);
  }
}

/// 用当前偏好与当前环境重算档位。
fn refresh(prefs: DisplayPrefs, env: &Rc<RefCell<LiveBgEnv>>) {
  let mut state = *env.borrow();
  state.motion_off = !prefs.pixel_motion_now();
  set_tier(resolve_tier(prefs.live_bg_now(), state));
}

/// 首页路由：首屏自带可交互传播模拟（轨道环 / 电离层弧线 / 信标脉冲），
/// 站点动态背景在这条路由上收起与示意同构的层，换页脉冲也不写。
fn is_home(path: &str) -> bool {
  ham_web_core::interaction::normalize_path(path) == "/"
}

/// 按当前路径写 / 摘首页收起属性（`<html data-live-bg-quiet="home">` 的唯一写入者）。
fn apply_quiet(path: &str) {
  let Some(root) = document().document_element() else {
    return;
  };
  if is_home(path) {
    let _ = root.set_attribute(QUIET_ATTR, "home");
  } else {
    let _ = root.remove_attribute(QUIET_ATTR);
  }
}

/// 换页脉冲第一步（由 `motion::RouteTransition` 在非首屏换页时调用）：先摘掉上一次的触发属性，
/// 返回这次是否需要在调用方的强制回流之后调用 [`fire_burst`] 把属性挂回去。
///
/// 与整页入场共用同一次强制回流，所以这里不再单独 `get_bounding_client_rect()`。
/// CSS 动画重播一次（约 1.1s）后自然停在透明态，不用定时器清理。静默档整层不画、做题页
/// （按目的地路由提前判掉）由 CSS 整层隐藏、首页收起整组同构层、像素风没有这一层，这几种情况
/// 都不挂回属性，同时顺手清掉上一页残留的触发属性；浅色照常播（CSS 负责把描边提亮到纸面可读的墨色）。
pub fn arm_burst(path: &str) -> bool {
  let doc = document();
  let Some(root) = doc.document_element() else {
    return false;
  };
  let _ = root.remove_attribute(BURST_ATTR);
  if super::page_mode::is_quiz_route(path) || is_home(path) {
    return false;
  }
  if root.get_attribute(TIER_ATTR).as_deref() == Some("static") {
    return false;
  }
  matches!(doc.query_selector(".md-live-bg"), Ok(Some(_)))
}

/// 换页脉冲第二步：调用方完成强制回流之后挂回触发属性，让 CSS 动画重播一遍。
pub fn fire_burst() {
  if let Some(root) = document().document_element() {
    let _ = root.set_attribute(BURST_ATTR, "");
  }
}

/// 页面不可见时暂停全部循环动画（`animation-play-state: paused`）。
fn apply_paused() {
  let Some(root) = document().document_element() else {
    return;
  };
  if document().hidden() {
    let _ = root.set_attribute(PAUSED_ATTR, "true");
  } else {
    let _ = root.remove_attribute(PAUSED_ATTR);
  }
}

/// 现代风全站动态背景的装饰层与控制器（`<html data-live-bg>` 的唯一写入者）。
#[component]
pub fn LiveBackground() -> impl IntoView {
  let prefs = use_display_prefs();
  let location = use_location();
  // 首帧前先落一次首页收起标记：Effect 晚于首帧的话会闪一帧完整背景。
  apply_quiet(&location.pathname.get_untracked());
  Effect::new(move |_| apply_quiet(&location.pathname.get()));
  let connection = connection_value();
  let env = Rc::new(RefCell::new(LiveBgEnv {
    reduced_motion: media_matches(REDUCED_QUERY),
    handheld: media_matches(HANDHELD_QUERY),
    ..LiveBgEnv::default()
  }));
  if let Some(connection) = connection.as_ref() {
    let mut state = env.borrow_mut();
    read_connection(&mut state, connection);
  }
  // 首帧前先落一次档位：CSS 从一开始就按正确档位画，不会先画完整档再降下去。
  refresh(prefs, &env);

  // 设置里改偏好或动效降级开关时重算。
  let effect_env = env.clone();
  Effect::new(move |_| {
    let _ = prefs.live_bg();
    let _ = prefs.pixel_motion();
    refresh(prefs, &effect_env);
  });

  // 系统减少动态效果 / 手持设备：用媒体查询变更事件，不轮询。
  let mut media_guards = Vec::new();
  {
    let env = env.clone();
    if let Some(guard) = MediaGuard::watch(REDUCED_QUERY, move |on| {
      env.borrow_mut().reduced_motion = on;
      refresh(prefs, &env);
    }) {
      media_guards.push(guard);
    }
  }
  {
    let env = env.clone();
    if let Some(guard) = MediaGuard::watch(HANDHELD_QUERY, move |on| {
      env.borrow_mut().handheld = on;
      refresh(prefs, &env);
    }) {
      media_guards.push(guard);
    }
  }
  let media_guards = SendWrapper::new(media_guards);
  on_cleanup(move || {
    for guard in media_guards.take() {
      guard.dispose();
    }
  });

  // 省流 / 有效连接类型变化：接口不一定实现 EventTarget，读不到就不建监听。
  if let Some(connection) = connection
    && let Ok(target) = connection.clone().dyn_into::<web_sys::EventTarget>()
  {
    let env = env.clone();
    let handler = Closure::<dyn Fn()>::new(move || {
      {
        let mut state = env.borrow_mut();
        read_connection(&mut state, &connection);
      }
      refresh(prefs, &env);
    });
    let _ = target.add_event_listener_with_callback("change", handler.as_ref().unchecked_ref());
    let guard = SendWrapper::new(ConnectionGuard { target, handler });
    on_cleanup(move || guard.take().dispose());
  }

  // 标签页切到后台：暂停循环，切回恢复。
  let doc = document();
  let on_visibility = Closure::<dyn Fn()>::new(apply_paused);
  let _ = doc
    .add_event_listener_with_callback("visibilitychange", on_visibility.as_ref().unchecked_ref());
  let visibility_guard = SendWrapper::new((doc, on_visibility));
  on_cleanup(move || {
    let (doc, handler) = visibility_guard.take();
    let _ =
      doc.remove_event_listener_with_callback("visibilitychange", handler.as_ref().unchecked_ref());
  });
  apply_paused();

  // 电池状态是渐进增强：有 `navigator.getBattery` 才监听，没有就按设备默认档。
  let alive = Rc::new(Cell::new(true));
  let battery_slot: Rc<RefCell<Option<BatteryGuard>>> = Rc::new(RefCell::new(None));
  {
    let slot = SendWrapper::new(battery_slot.clone());
    let alive_guard = SendWrapper::new(alive.clone());
    on_cleanup(move || {
      alive_guard.set(false);
      if let Some(guard) = slot.borrow_mut().take() {
        guard.dispose();
      }
    });
  }
  let nav = window().navigator();
  if let Some(get_battery) = js_sys::Reflect::get(&nav, &"getBattery".into())
    .ok()
    .and_then(|f| f.dyn_into::<js_sys::Function>().ok())
    && let Ok(promise) = get_battery.call0(&nav)
    && let Ok(promise) = promise.dyn_into::<js_sys::Promise>()
  {
    let env = env.clone();
    let slot = battery_slot.clone();
    let alive = alive.clone();
    leptos::task::spawn_local(async move {
      let Ok(manager) = wasm_bindgen_futures::JsFuture::from(promise).await else {
        return;
      };
      if !alive.get() {
        return;
      }
      read_battery(&env, &manager);
      refresh(prefs, &env);
      let Ok(target) = manager.clone().dyn_into::<web_sys::EventTarget>() else {
        return;
      };
      let on_level = {
        let env = env.clone();
        let manager = manager.clone();
        Closure::<dyn Fn()>::new(move || {
          read_battery(&env, &manager);
          refresh(prefs, &env);
        })
      };
      let on_charging = {
        let env = env.clone();
        let manager = manager.clone();
        Closure::<dyn Fn()>::new(move || {
          read_battery(&env, &manager);
          refresh(prefs, &env);
        })
      };
      let _ =
        target.add_event_listener_with_callback("levelchange", on_level.as_ref().unchecked_ref());
      let _ = target
        .add_event_listener_with_callback("chargingchange", on_charging.as_ref().unchecked_ref());
      *slot.borrow_mut() = Some(BatteryGuard {
        manager,
        on_level,
        on_charging,
      });
    });
  }

  // 卸载（切回像素风）时摘掉写在 `<html>` 上的属性，不留残值。
  let root_guard = SendWrapper::new(document().document_element());
  on_cleanup(move || {
    if let Some(root) = root_guard.take() {
      let _ = root.remove_attribute(TIER_ATTR);
      let _ = root.remove_attribute(PAUSED_ATTR);
      let _ = root.remove_attribute(BURST_ATTR);
      let _ = root.remove_attribute(QUIET_ATTR);
    }
  });

  view! {
    <div class="md-live-bg" aria-hidden="true">
      <span class="md-live-stars"></span>
      <span class="md-live-twinkle" data-star="a"></span>
      <span class="md-live-twinkle" data-star="b"></span>
      <span class="md-live-twinkle" data-star="c"></span>
      <span class="md-live-beacon"></span>
      <span class="md-live-earth">
        <span class="md-live-meridian" data-meridian="a"></span>
        <span class="md-live-meridian" data-meridian="b"></span>
        <span class="md-live-greyline"></span>
      </span>
      <span class="md-live-trace" data-trace="a"></span>
      <span class="md-live-trace" data-trace="b"></span>
      <span class="md-live-trace" data-trace="c"></span>
      <span class="md-live-orbit"></span>
      <span class="md-live-orbit" data-orbit="b"></span>
      <span class="md-live-sweep"></span>
      <span class="md-live-ping"></span>
      <span class="md-live-ping" data-ping="b"></span>
      <span class="md-live-station"></span>
      <span class="md-live-meteor"></span>
      <span class="md-live-burst"></span>
    </div>
  }
}
