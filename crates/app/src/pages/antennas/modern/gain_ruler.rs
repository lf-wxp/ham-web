//! 页头右栏「增益量级尺」：-25…+30 dBi 横轴、6 行族轨、零线、刻度与读图注。
//!
//! 整块 `role="img"` + 完整 `aria-label`；轨道、条与零线 `aria-hidden`，
//! 同一信息由相邻原文与卡片承担。

use ham_web_core::antennas::{ANTENNA_FAMILIES, gain_pct};
use leptos::prelude::*;

use super::gain_row::GainRow;
use super::{domain_range_head, ruler_aria_text};
use crate::i18n::t;
use crate::kit_modern::left_style;

/// 刻度位置（dBi）：-20 / -10 / 0 / 10 / 20 / 30。
const TICKS: [f64; 6] = [-20.0, -10.0, 0.0, 10.0, 20.0, 30.0];

#[component]
pub(super) fn GainRuler() -> impl IntoView {
  let rows = (0..ANTENNA_FAMILIES.len())
    .map(|index| view! { <GainRow index=index /> })
    .collect_view();
  let ticks = TICKS
    .into_iter()
    .map(|value| {
      view! {
        <span class="md-an-tick" style=left_style(gain_pct(value))>
          <i></i>
          <b class="md-mono">{format!("{value:.0}")}</b>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-an-ruler" role="img" aria-label=Signal::derive(ruler_aria_text)>
      <div class="md-an-ruler-head">
        <span>{move || t("knowledge.an-ruler-title")}</span>
        <span class="md-mono">{domain_range_head}</span>
      </div>
      <div class="md-an-ruler-rows">{rows}</div>
      <div class="md-an-axis" aria-hidden="true">
        {ticks}
      </div>
      <div class="md-an-ruler-foot">{move || t("knowledge.an-ruler-foot")}</div>
    </div>
  }
}
