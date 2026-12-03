//! 现代风首屏：值机标签 + BAND 选择 + 大字号主张 + 发射塔主视觉。
//!
//! 版式对齐设计板（`docs/design/s9/src/pages/home.js`）：左侧一句主张、一个主行动、
//! 一排状态灯；右侧是正在发报的塔。题库类别与版本选择器收在首行的「BAND」位置 ——
//! 设计稿那里本来就是一个静态的 BAND A，产品里它必须是可换的，所以让控件占据同一格，
//! 不再额外占一张卡。
//!
//! 主视觉是纯 SVG（随主题变色、无位图资产、无网络请求）；视差由 JS 写 transform，
//! 系统「减少动态效果」下直接落位。

use std::cell::Cell;
use std::rc::Rc;

use ham_web_core::Bank;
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
  let art_ref = NodeRef::<leptos::html::Div>::new();
  let leds_ref = NodeRef::<leptos::html::Div>::new();

  // 系统「减少动态效果」的查询对象只建一次：`match_media` 每次调用都会新建一个
  // `MediaQueryList`，放在 scroll 回调里（每秒几十次）是纯浪费。
  let reduced = web_sys::window().and_then(|w| {
    w.match_media("(prefers-reduced-motion: reduce)")
      .ok()
      .flatten()
  });

  // 三层视差：文案慢、主视觉快、状态灯居中（设计板 `playHome` 的同一组系数）。读 `NodeRef` 一律用 `try_get_untracked()` ——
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
    if let Some(el) = art_ref.try_get_untracked().flatten() {
      let style = web_sys::HtmlElement::style(&el);
      let _ = style.set_property(
        "transform",
        &format!(
          "translateY({:.1}px) scale({:.3})",
          y * 0.30,
          1.0 + y * 0.0004
        ),
      );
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

          <div class="md-hero-art md-home-art" node_ref=art_ref>
            // 极光只落在主视觉容器里，与设计稿的 `.s9-aurora` 同口径。
            <div class="md-aurora" aria-hidden="true"></div>

            // 发射塔 + 三圈同心电波 + 地平线网格。全部用主题变量，暗色下自动变「电光」。
            <svg viewBox="0 0 420 360" aria-hidden="true">
              <defs>
                <linearGradient id="md-art-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="var(--md-blue)" stop-opacity="0.85" />
                  <stop offset="100%" stop-color="var(--md-violet)" stop-opacity="0.1" />
                </linearGradient>
                <linearGradient id="md-art-mast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--md-blue)" stop-opacity="0.95" />
                  <stop offset="100%" stop-color="var(--md-blue)" stop-opacity="0.25" />
                </linearGradient>
                <linearGradient id="md-art-horizon" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="var(--md-violet)" stop-opacity="0" />
                  <stop offset="50%" stop-color="var(--md-blue)" stop-opacity="0.55" />
                  <stop offset="100%" stop-color="var(--md-violet)" stop-opacity="0" />
                </linearGradient>
                <linearGradient id="md-art-axis" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--md-blue)" stop-opacity="0" />
                  <stop offset="22%" stop-color="var(--md-blue)" stop-opacity="0.18" />
                  <stop offset="78%" stop-color="var(--md-blue)" stop-opacity="0.18" />
                  <stop offset="100%" stop-color="var(--md-blue)" stop-opacity="0" />
                </linearGradient>
              </defs>

              // 几何底盘：实线外圆 + 虚线内圈 + 竖直轴线，把塔与电波收进同一个圆心。
              <circle cx="210" cy="170" r="150" fill="none" stroke="var(--md-blue)" stroke-opacity="0.26" stroke-width="1" />
              <line x1="210" y1="20" x2="210" y2="320" stroke="url(#md-art-axis)" stroke-width="1" />
              <circle cx="210" cy="170" r="99" fill="none" stroke="var(--md-blue)" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="4 6" />

              <defs>
                <radialGradient id="md-moon" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="var(--md-orange)" stop-opacity="0.55" />
                  <stop offset="42%" stop-color="var(--md-violet)" stop-opacity="0.16" />
                  <stop offset="72%" stop-color="var(--md-violet)" stop-opacity="0" />
                  <stop offset="100%" stop-color="var(--md-violet)" stop-opacity="0" />
                </radialGradient>
              </defs>
              // 月亮 / 电离层辉光：塔背后的光源，让剪影有前后层次。
              <circle cx="210" cy="96" r="132" fill="url(#md-moon)" />

              // 星点：极低透明度的装饰
              <g fill="var(--md-fg)" opacity="0.35">
                <circle cx="52" cy="58" r="1.6" />
                <circle cx="96" cy="34" r="1.1" />
                <circle cx="352" cy="72" r="1.6" />
                <circle cx="392" cy="42" r="1.1" />
                <circle cx="330" cy="26" r="1" />
                <circle cx="24" cy="130" r="1" />
              </g>

              // 同心电波（CSS 错峰扩散）
              <g fill="none" stroke="url(#md-art-ring)" stroke-width="1.5">
                <circle class="md-ring-wave" cx="210" cy="96" r="34" />
                <circle class="md-ring-wave" cx="210" cy="96" r="62" />
                <circle class="md-ring-wave" cx="210" cy="96" r="92" />
              </g>

              // 塔身：两根斜梁 + 横撑 + 顶部航标灯
              <g class="md-tower-glow" fill="none" stroke="url(#md-art-mast)" stroke-width="2">
                <path d="M196 300 L210 100 L224 300" stroke-linejoin="round" />
                <path d="M199 258h22M202 216h16M205 174h10M207.5 136h5" stroke-width="1.4" />
                <path d="M196 300 L150 316M224 300 L270 316" stroke-width="1.2" opacity="0.5" />
              </g>
              <circle cx="210" cy="96" r="4.5" fill="var(--md-orange)" />
              <circle cx="210" cy="96" r="9" fill="none" stroke="var(--md-orange)" stroke-opacity="0.35" />

              // ---- 卫星通信：轨道 + 卫星 + 下行波束 ----
              <g class="md-sat" fill="none" stroke="var(--md-blue)" stroke-opacity="0.45" stroke-width="1">
                <path d="M58 172 Q150 78 248 114" stroke-dasharray="3 7" />
              </g>
              // CSS 的 transform 会覆盖 SVG 的 transform 属性，所以位移放在外层，
              // 动画放在内层（否则卫星会被动画拽到原点）。
              <g transform="translate(132 116)">
                <g class="md-sat">
                  <rect x="-7" y="-6" width="14" height="12" rx="2" fill="var(--md-surface-3)" stroke="var(--md-blue)" stroke-width="1.2" />
                  <rect x="-26" y="-4" width="16" height="8" rx="1" fill="var(--md-blue)" fill-opacity="0.35" stroke="var(--md-blue)" stroke-width="0.8" />
                  <rect x="10" y="-4" width="16" height="8" rx="1" fill="var(--md-blue)" fill-opacity="0.35" stroke="var(--md-blue)" stroke-width="0.8" />
                  <line x1="0" y1="-6" x2="0" y2="-16" stroke="var(--md-blue)" stroke-width="1.2" />
                  <path d="M-2 8 L-14 40 M2 8 L14 40" stroke="var(--md-orange)" stroke-opacity="0.35" stroke-dasharray="2 5" stroke-width="1" />
                </g>
              </g>

              // ---- EME（月面反射）：地面站 → 月球 → 回波 ----
              <g fill="none" stroke="var(--md-violet)" stroke-width="1.1">
                <path class="md-eme" d="M214 292 Q286 120 336 96" stroke-opacity="0.55" />
                <path class="md-eme md-eme-back" d="M330 110 Q262 168 196 296" stroke-opacity="0.3" />
              </g>

              // 月球本体（EME 的反射体）：比背景辉光更实的圆盘 + 两个环形山
              <g class="md-moon-disc">
                <circle cx="336" cy="96" r="17" fill="var(--md-surface-3)" fill-opacity="0.92" />
                <circle cx="331" cy="91" r="4" fill="var(--md-fg)" fill-opacity="0.1" />
                <circle cx="341" cy="101" r="2.6" fill="var(--md-fg)" fill-opacity="0.08" />
              </g>

              // 远山剪影：两层，越远越淡。
              <path d="M0 300 L60 268 L108 286 L150 262 L210 292 L268 258 L322 288 L368 270 L420 300 Z" fill="var(--md-blue)" opacity="0.10" />
              <path d="M0 300 L52 282 L96 296 L150 276 L210 298 L270 280 L330 296 L378 284 L420 300 Z" fill="var(--md-violet)" opacity="0.12" />

              // 地平线 + 透视网格
              <path d="M8 300h404" stroke="url(#md-art-horizon)" stroke-width="1.2" />
              <g stroke="var(--md-blue)" stroke-opacity="0.22" stroke-width="1">
                <path d="M120 300 L60 360M170 300 L130 360M210 300 L210 360M250 300 L290 360M300 300 L360 360" />
                <path d="M40 318h345M56 336h312" stroke-opacity="0.12" />
              </g>
            </svg>
          </div>
        </div>
        <div class="md-home-rule" aria-hidden="true"></div>
      </div>
    </section>
  }
}
