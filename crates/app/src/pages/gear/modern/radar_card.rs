//! 对比台左栏：六轴雷达卡片（小标题 + 雷达 SVG + 图例）。
//!
//! 轴名与 `viewBox` 宽度都在 `GearRadarSvg` 构建时一次算出，所以切语言要整图重建：这里
//! 订阅界面语言（`locale().get()`）后重建雷达。

use leptos::prelude::*;

use super::radar_legend::GearRadarLegend;
use super::radar_svg::GearRadarSvg;
use super::state::GearState;
use crate::i18n::t;

#[component]
pub(super) fn GearRadarCard() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <div class="md-gear-radar">
      <div class="md-gear-subhead">
        <b>{move || t("knowledge.radar-title")}</b>
        <span>{move || t("knowledge.gear-radar-sub")}</span>
      </div>
      {move || {
        // 轴名与视口宽度在构建时一次算出：切语言时整图重建。
        let _ = crate::i18n::locale().get();
        let models = state.models.get();
        let axes = state.preset.get().axes();
        let series = state.series.get();
        view! { <GearRadarSvg models=models axes=axes series=series /> }
      }}
      <GearRadarLegend />
    </div>
  }
}
