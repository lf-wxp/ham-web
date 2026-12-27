//! 页头史密斯盘卡片：头行（`史密斯盘 / SMITH CHART` + `示意 · 非测量`）+ 220×200 小盘 +
//! 四项概念图例 + 读图注。
//!
//! 图例四项的编号与 02 四条概念一一对应；小盘只画 Γ 平面几何，不标测量阻抗、
//! 驻波读数或仪器型号。小盘是语义图（`role="img"` + 完整 `aria-label`）。

use ham_web_core::antenna_analyzer::{ANALYZER_CONCEPT_META, SMITH_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::plate_svg::AnzPlateSvg;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnzPlate() -> impl IntoView {
  let legend = SMITH_CONCEPTS
    .iter()
    .enumerate()
    .map(|(index, &(term, _))| {
      let no = format_ordinal(index);
      let tone = ANALYZER_CONCEPT_META
        .get(index)
        .map_or("blue", |meta| meta.tone);
      view! {
        <span role="listitem" data-tone=tone>
          <i class="md-mono" aria-hidden="true">
            {no}
          </i>
          {move || kt_tracked(term)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-anz-plate">
      <div class="md-anz-plate-head">
        <span>{move || t("knowledge.anz-plate-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-anz-plate-body">
        <AnzPlateSvg />
        <div
          class="md-anz-plate-legend"
          role="list"
          aria-label=move || t("knowledge.anz-concepts-aria")
        >
          {legend}
        </div>
      </div>
      <p class="md-anz-plate-note">{move || t("knowledge.anz-plate-note")}</p>
    </div>
  }
}
