//! 雷达图图例：每台选中机型一条实线（系列色点 + 名称 + `实线`），
//! 末尾一条虚线样本说明「我的实测 · 录入后叠加」（不预填数值）。

use leptos::prelude::*;

use super::full_name;
use super::state::GearState;
use crate::i18n::t;

#[component]
pub(super) fn GearRadarLegend() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <ul
      class="md-gear-legend"
      aria-label=move || t("knowledge.gear-radar-legend-aria")
    >
      {move || {
        state
          .models
          .get()
          .into_iter()
          .enumerate()
          .map(|(i, gear)| {
            view! {
              <li data-series=i.to_string()>
                <i class="md-gear-dot" aria-hidden="true"></i>
                <span>{full_name(gear)}</span>
                <i class="md-mono">{move || t("knowledge.gear-legend-solid")}</i>
              </li>
            }
          })
          .collect_view()
      }}
      <li class="md-gear-legend-dash">
        <i class="md-gear-dash" aria-hidden="true"></i>
        <span>{move || t("knowledge.gear-legend-own")}</span>
        <i class="md-mono">{move || t("knowledge.gear-legend-own-note")}</i>
      </li>
    </ul>
  }
}
