//! 页头右栏「十进制谱」：14 个带号两行（上行橙色 = 有业余划分，下行蓝色 = 有卫星划分）
//! + 五个对数刻度 + 微波括号 + 图例与提示。
//!
//! 带格、刻度与图例计数都由 `BANDS` 与 `DECADE_TICKS` 派生；谱整体用 `role="img"`
//! 给出完整读数，两行格子对读屏隐藏（正册才是语义）。

use ham_web_core::bands::{DECADE_TICKS, decade_tick_pct};
use leptos::prelude::*;

use super::ruler_row::RulerRow;
use super::{
  ruler_amateur_text, ruler_aria_text, ruler_hint_text, ruler_meta_text, ruler_mw_text,
  ruler_sat_text,
};
use crate::i18n::t;

#[component]
pub(super) fn DecimalRuler() -> impl IntoView {
  let ticks = DECADE_TICKS
    .iter()
    .map(|&(label, hz)| {
      let style = format!("--p:{:.2}%", decade_tick_pct(hz));
      view! {
        <span class="md-bd-ruler-tick md-mono" style=style>
          {label}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-bd-ruler">
      <div class="md-bd-ruler-head">
        <span>{move || t("knowledge.bd-ruler-title")}</span>
        <span class="md-mono">{move || ruler_meta_text()}</span>
      </div>
      <div class="md-bd-ruler-rows" role="img" aria-label=ruler_aria_text>
        <RulerRow row="amateur" />
        <RulerRow row="sat" />
      </div>
      <div class="md-bd-ruler-axis" aria-hidden="true">
        {ticks}
      </div>
      <div class="md-bd-ruler-mw" aria-hidden="true">
        <span>{move || ruler_mw_text()}</span>
      </div>
      <div class="md-bd-ruler-legend">
        <span data-tone="accent">
          <i aria-hidden="true"></i>
          {move || ruler_amateur_text()}
        </span>
        <span data-tone="blue">
          <i aria-hidden="true"></i>
          {move || ruler_sat_text()}
        </span>
        <span class="md-bd-ruler-hint">{move || ruler_hint_text()}</span>
      </div>
    </div>
  }
}
