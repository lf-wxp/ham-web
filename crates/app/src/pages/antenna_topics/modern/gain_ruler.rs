//! 04 dBi / dBd 双刻度：0 dBd ↔ 2.15 dBi、6 dBd ↔ 8.15 dBi 两轨对齐，
//! 下方是 +2.15 dB 桥句与功率口径（6.5× / 4.0×、EIRP = ERP × 1.64）。
//! 刻度与功率数字由 `ATP_GAIN_MARKS` / `ATP_GAIN_POWER` 派生；两轨都是示意刻度。

use ham_web_core::antenna_topics::ATP_GAIN_MARKS;
use leptos::prelude::*;

use super::labels::{
  gain_bridge_value, gain_dbd_tick, gain_dbi_tick, gain_fill_style, gain_mark_left,
};
use super::power_cell::AtpPowerCell;
use crate::i18n::t;

#[component]
pub(super) fn AtpGainRuler() -> impl IntoView {
  let fill_style = gain_fill_style();
  let bridge = gain_bridge_value();

  let dbd_marks = ATP_GAIN_MARKS
    .iter()
    .map(|mark| {
      let left = gain_mark_left(mark);
      let tick = gain_dbd_tick(mark);
      view! {
        <i class="md-atp-gain-mark" style=left.clone() aria-hidden="true"></i>
        <span class="md-atp-gain-tick" style=left>{tick}</span>
      }
    })
    .collect_view();
  let dbi_marks = ATP_GAIN_MARKS
    .iter()
    .map(|mark| {
      let left = gain_mark_left(mark);
      let tick = gain_dbi_tick(mark);
      view! {
        <i class="md-atp-gain-mark" style=left.clone() aria-hidden="true"></i>
        <span class="md-atp-gain-tick" style=left>{tick}</span>
      }
    })
    .collect_view();

  view! {
    <div class="md-atp-gainfig">
      <div class="md-atp-rig-head">
        <span>{move || t("knowledge.atp-gain-title")}</span>
        <span class="md-mono">{move || t("knowledge.atp-gain-formula")}</span>
      </div>
      <div role="img" aria-label=move || t("knowledge.atp-gain-aria")>
        <div class="md-atp-gain-row" data-tone="accent">
          <span class="md-atp-gain-label md-mono">"dBd"</span>
          <div class="md-atp-gain-track" aria-hidden="true">
            <i class="md-atp-gain-fill" style=fill_style.clone()></i>
            {dbd_marks}
          </div>
        </div>
        <div class="md-atp-gain-row" data-tone="blue">
          <span class="md-atp-gain-label md-mono">"dBi"</span>
          <div class="md-atp-gain-track" aria-hidden="true">
            <i class="md-atp-gain-fill" style=fill_style></i>
            {dbi_marks}
          </div>
        </div>
        <div class="md-atp-gain-bridge">
          <span class="md-mono">{bridge}</span>
          {move || t("knowledge.atp-gain-bridge")}
        </div>
      </div>
      <div class="md-atp-gain-power">
        <AtpPowerCell index=0 />
        <span class="md-atp-gain-eq md-mono">{move || t("knowledge.atp-gain-eq")}</span>
        <AtpPowerCell index=1 />
      </div>
      <p class="md-atp-rig-note">{move || t("knowledge.atp-gain-note")}</p>
    </div>
  }
}
