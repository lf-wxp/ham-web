//! 架高卡：只在「偶极子（架高可调）」出现。
//!
//! 头行（`架高 / HEIGHT` + 当前值 `0.50 λ`）+ 真实滑杆（0.10–1.00 λ，step 0.05）+ 两端刻度 +
//! 说明 + 三态小图（0.25 / 0.50 / 1.00 λ）。滑杆拖动重算方向图曲线（状态在 01 面板里）。

use leptos::prelude::*;

use super::height_mini::AmtHeightMini;
use super::labels::height_value_text;
use crate::i18n::t;
use crate::ui::Slider;

const STATES: [(f64, &str, &str); 3] = [
  (0.25, "0.25 λ", "knowledge.amt-height-zenith"),
  (0.5, "0.50 λ", "knowledge.amt-height-about-30"),
  (1.0, "1.00 λ", "knowledge.amt-height-about-145"),
];

#[component]
pub(super) fn AmtHeightControl(height_wl: RwSignal<f64>) -> impl IntoView {
  let states = STATES
    .iter()
    .map(|&(value, label, note_key)| {
      view! {
        <span class="md-amt-hstate" role="listitem">
          <AmtHeightMini height_wl=value />
          <b class="md-mono">{label}</b>
          <i>{move || t(note_key)}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-amt-height">
      <div class="md-amt-height-head">
        <span>{move || t("knowledge.amt-height-head")}</span>
        <span class="md-mono">{move || height_value_text(height_wl.get())}</span>
      </div>
      <Slider
        value=Signal::derive(move || height_wl.get())
        on_change=Callback::new(move |v: f64| height_wl.set(v.clamp(0.1, 1.0)))
        min=0.1
        max=1.0
        step=0.05
        aria_label=Signal::derive(move || t("knowledge.height-wavelengths"))
        aria_valuetext=Signal::derive(move || height_value_text(height_wl.get()))
        class="md-amt-slider"
      />
      <div class="md-amt-range-scale">
        <span class="md-mono">"0.10 λ"</span>
        <span class="md-mono">"1.00 λ"</span>
      </div>
      <p class="md-amt-height-note">{move || t("knowledge.amt-height-note")}</p>
      <div
        class="md-amt-hstates"
        role="list"
        aria-label=move || t("knowledge.amt-height-states-aria")
      >
        {states}
      </div>
    </div>
  }
}
