//! 01 左侧台站剖面卡片：卡片头（`台站剖面 / SECTION` + `示意 · 非比例`）+ SVG 示意 +
//! B1–B5 图例 + 读图注。
//!
//! 只有 SVG 区是 `role="img"` 带完整读屏说明，内层 SVG `aria-hidden`；图例与读图注在它外面，
//! 读屏可当普通文字读出。图只画五要素的位置关系，不按真实比例，不是接线图或施工图。

use ham_web_core::repeater_build::{REPEATER_BUILD, REPEATER_BUILD_META};
use leptos::prelude::*;

use super::figure_svg::StationFigureSvg;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn StationFigure() -> impl IntoView {
  let legend = REPEATER_BUILD_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let (term, _) = REPEATER_BUILD[index];
      view! {
        <span class="md-rpb-legend" data-tone=meta.tone role="listitem">
          <b class="md-mono">{meta.no}</b>
          {move || kt_tracked(term)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-rpb-figure">
      <div class="md-rpb-figure-head">
        <span>{move || t("knowledge.rpb-figure-title")}</span>
        <span class="md-mono">{move || t("knowledge.ai-figure-scale-note")}</span>
      </div>
      <div
        class="md-rpb-figure-body"
        role="img"
        aria-label=move || t("knowledge.rpb-figure-aria")
      >
        <StationFigureSvg />
      </div>
      <div
        class="md-rpb-figure-legend"
        role="list"
        aria-label=move || t("knowledge.rpb-figure-legend-aria")
      >
        {legend}
      </div>
      <p class="md-rpb-figure-note">{move || t("knowledge.rpb-figure-note")}</p>
    </div>
  }
}
