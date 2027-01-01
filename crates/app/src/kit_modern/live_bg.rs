//! 现代风「静默频段」动态背景：固定装饰层 + 档位控制器。
//!
//! 画面在 `style/modern/kit/105-live-bg.css`（静态星空与地球地平线、绕地轨道卫星、
//! 三条电离层弧线、瀑布扫描、地平线上方两圈信标脉冲），
//! 档位规则在 `ham_web_core::live_bg`（纯逻辑 + 单测）。这里只做两件事：
//! 1. 采集浏览器环境（系统减弱动效 / 站内动效降级 / 省流 / 电池 / 手持设备）与用户偏好，
//!    把实际档位写到 `<html data-live-bg>`，CSS 一处响应；
//! 2. 页面不可见时挂 `data-live-bg-paused` 暂停循环，切回可见摘掉。
//!
//! 不用 rAF、不用定时器：环境不变就不占主线程；只在事件（媒体查询、电池、连接、可见性、偏好）到来时重算。
//! 组件只挂在现代风（`app/mod.rs` 按风格分支），卸载（切回像素风）时摘掉属性与全部监听。
//! 做题页（`body[data-page-mode]`）与浅色、打印由 CSS 直接不显示 / 只留一条弧线，不必经过控制器。

use std::cell::{Cell, RefCell};
use std::rc::Rc;

use ham_web_core::live_bg::{
  LOW_BATTERY_LEVEL, LiveBgEnv, LiveBgTier, is_slow_network, resolve_tier,
};
use leptos::prelude::*;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::JsValue;
use wasm_bindgen::closure::Closure;

use crate::theme::{DisplayPrefs, use_display_prefs};
use crate::util::{document, window};

const TIER_ATTR: &str = "data-live-bg";
const PAUSED_ATTR: &str = "data-live-bg-paused";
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
}

/// 用当前偏好与当前环境重算档位。
fn refresh(prefs: DisplayPrefs, env: &Rc<RefCell<LiveBgEnv>>) {
  let mut state = *env.borrow();
  state.motion_off = !prefs.pixel_motion_now();
  set_tier(resolve_tier(prefs.live_bg_now(), state));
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
    }
  });

  view! {
    <div class="md-live-bg" aria-hidden="true">
      <span class="md-live-stars"></span>
      <span class="md-live-earth"></span>
      <span class="md-live-trace" data-trace="a"></span>
      <span class="md-live-trace" data-trace="b"></span>
      <span class="md-live-trace" data-trace="c"></span>
      <span class="md-live-orbit"></span>
      <span class="md-live-sweep"></span>
      <span class="md-live-ping"></span>
      <span class="md-live-ping" data-ping="b"></span>
    </div>
  }
}
