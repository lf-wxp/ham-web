//! 现代风首屏：值机标签 + BAND 选择 + 大字号主张 + 可交互的传播模拟。
//!
//! 版式对齐设计板（`docs/design/modern/s9/src/pages/home.js`）：左侧一句主张、一个主行动、
//! 一排状态灯；右侧是可调的传播路径示意（原设计稿的发射塔主视觉）。题库类别与版本选择器
//! 收在首行的「BAND」位置 —— 设计稿那里本来就是一个静态的 BAND A，产品里它必须是可换的，
//! 所以让控件占据同一格，不再额外占一张卡。
//!
//! 主视觉是纯 SVG（随主题变色、无位图资产、无网络请求）；文案与状态灯的视差由 JS 写 transform，
//! 系统「减少动态效果」下直接落位。

use std::cell::Cell;
use std::rc::Rc;

use ham_web_core::Bank;
use ham_web_core::propagation::{LabParams, simulate};
use leptos::ev;
use leptos::prelude::*;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::closure::Closure;

use crate::components::bank_selector::QuestionBankSelector;
use crate::i18n::t;
use crate::kit_modern::{LedKind, ModernLed};
use crate::pages::bank_href;
use crate::ui::{ButtonLink, Variant};

use super::lab_readout::LabReadout;
use super::propagation_lab::PropagationLab;

#[component]
pub fn ModernHero(
  version: RwSignal<Option<String>>,
  bank: RwSignal<Bank>,
  /// 题库可用性检查进行中：选择器整体禁用，避免选到半截状态；CTA 不置灰，
  /// 点击由 `on_navigate` 守卫拦截（`ButtonLink` 没有 `disabled` 语义）。
  #[prop(into)]
  disabled: Signal<bool>,
  /// 题库不可用时的拦截器（由 `ModernHome` 提供，与像素首页同一套口径）。
  on_navigate: Callback<web_sys::MouseEvent>,
) -> impl IntoView {
  let copy_ref = NodeRef::<leptos::html::Div>::new();
  let leds_ref = NodeRef::<leptos::html::Div>::new();

  // 传播模拟的状态提到首屏：左侧读数条与右侧插画共用同一份选择。
  let lab = LabParams::default();
  let lab_freq = RwSignal::new(lab.freq_index);
  let lab_power = RwSignal::new(lab.power_kw);
  let lab_height = RwSignal::new(lab.height_m);
  let lab_night = RwSignal::new(lab.night);
  let lab_reading = Memo::new(move |_| {
    simulate(LabParams {
      freq_index: lab_freq.get(),
      power_kw: lab_power.get(),
      height_m: lab_height.get(),
      night: lab_night.get(),
    })
  });

  // 系统「减少动态效果」的查询对象只建一次：`match_media` 每次调用都会新建一个
  // `MediaQueryList`，放在 scroll 回调里（每秒几十次）是纯浪费。
  let reduced = web_sys::window().and_then(|w| {
    w.match_media("(prefers-reduced-motion: reduce)")
      .ok()
      .flatten()
  });

  // 两层视差：文案慢、状态灯居中（设计板 `playHome` 的同一组系数）。主视觉不再跟着视差位移 ——
  // 它下面多了可操作的读数屏，整块下移会和第一张内容卡叠在一起。读 `NodeRef` 一律用 `try_get_untracked()` ——
  // 这里跑在滚动回调 / rAF 里，既没有观察者，也可能在组件卸载之后才执行。
  let apply: Rc<dyn Fn()> = Rc::new(move || {
    if reduced.as_ref().is_some_and(|m| m.matches()) {
      return;
    }
    let y = web_sys::window()
      .and_then(|w| w.scroll_y().ok())
      .unwrap_or(0.0)
      .clamp(0.0, 900.0);

    if let Some(el) = copy_ref.try_get_untracked().flatten() {
      let style = web_sys::HtmlElement::style(&el);
      let _ = style.set_property("transform", &format!("translateY({:.1}px)", -y * 0.18));
      let _ = style.set_property("opacity", &format!("{:.2}", (1.0 - y / 1100.0).max(0.45)));
    }
    if let Some(el) = leds_ref.try_get_untracked().flatten() {
      let style = web_sys::HtmlElement::style(&el);
      let _ = style.set_property("transform", &format!("translateY({:.1}px)", y * 0.15));
      let _ = style.set_property("opacity", &format!("{:.2}", (1.0 - y / 900.0).max(0.2)));
    }
  });

  // 滚动合帧：scroll 事件每帧可能来好几次，全都直接写样式等于每帧做两三遍重排。
  let ticking = Rc::new(Cell::new(false));
  let schedule: Rc<dyn Fn()> = {
    let apply = Rc::clone(&apply);
    let ticking = Rc::clone(&ticking);
    Rc::new(move || {
      if ticking.replace(true) {
        return;
      }
      let apply = Rc::clone(&apply);
      let ticking = Rc::clone(&ticking);
      let cb = Closure::once_into_js(move || {
        ticking.set(false);
        apply();
      });
      if let Some(w) = web_sys::window() {
        let _ = w.request_animation_frame(cb.unchecked_ref());
      }
    })
  };

  // 首帧同步执行一次：刷新后浏览器会恢复滚动位置，走 rAF 会先闪一帧「没有视差」。
  Effect::new({
    let apply = Rc::clone(&apply);
    move |_| apply()
  });

  let handle = {
    let schedule = Rc::clone(&schedule);
    window_event_listener(ev::scroll, move |_| schedule())
  };
  let handle = SendWrapper::new(Some(handle));
  on_cleanup(move || {
    if let Some(h) = handle.take() {
      h.remove();
    }
  });

  view! {
    // `data-pause-offscreen`：滚出视口时暂停极光、电波这些循环动画。
    <section class="md-hero-band md-home-hero" data-pause-offscreen="">
      <div class="md-shell">
        <div class="md-home-hero-grid">
          <div class="md-home-copy" node_ref=copy_ref>
            <div class="md-home-kicker">
              <span class="md-label">{move || t("home.hero-kicker")}</span>
              <QuestionBankSelector
                selected_version=version
                selected_bank=bank
                disabled=disabled
                compact=true
              />
            </div>

            <p class="md-home-note">{move || t("home.hero-picker-note")}</p>

            <h1 class="md-home-title">
              <span>{move || t("home.hero-title-a")}</span>
              <span>
                {move || t("home.hero-title-b")}
                <em>{move || t("home.hero-title-em")}</em>
              </span>
            </h1>

            <div class="md-home-cta">
              <span class="md-home-trust">{move || t("home.hero-trust")}</span>
              <ButtonLink
                variant=Variant::Default
                tx=true
                arrow=true
                href=Signal::derive(move || {
                  bank_href("/practice", version.get().as_deref(), bank.get())
                })
                on_click=on_navigate
              >
                {move || t("home.start-practice")}
              </ButtonLink>
              <kbd class="md-home-key" aria-hidden="true">"↵"</kbd>
            </div>

            <div class="md-home-leds" node_ref=leds_ref>
              <ModernLed kind=LedKind::Rx>{move || t("home.hero-led-rx")}</ModernLed>
              <ModernLed kind=LedKind::Tx>{move || t("home.hero-led-tx")}</ModernLed>
              <ModernLed kind=LedKind::Info>{move || t("home.hero-led-info")}</ModernLed>
            </div>
          </div>

          // 传播模拟的读数放在插画上方（同一列），不压住动画；为此主视觉多占一行高度。
          <div class="md-home-lab">
            <LabReadout reading=lab_reading power_kw=lab_power />

            <PropagationLab
              freq_index=lab_freq
              power_kw=lab_power
              height_m=lab_height
              night=lab_night
              reading=lab_reading
            />
          </div>
        </div>
        <div class="md-home-rule" aria-hidden="true"></div>
      </div>
    </section>
  }
}
