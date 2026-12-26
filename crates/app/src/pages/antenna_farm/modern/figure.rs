//! 台站总图卡片：卡片头（`台站总图 / SITE PLAN` + `示意 · 非比例`）+ SVG 示意 +
//! A1–A6 锚点图例 + 读图注。
//!
//! 只有图题下的 SVG 区是 `role="img"` 带完整读屏说明；锚点图例与读图注在它外面，
//! 读屏可当普通文字读出。图只按原文画关系，不按比例，也不给间距与高度数值。

use ham_web_core::antenna_farm::{FARM_FACTOR_META, FARM_FACTORS};
use leptos::prelude::*;

use super::figure_svg::AfFigureSvg;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AfFigure() -> impl IntoView {
  let legend = FARM_FACTOR_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let term = FARM_FACTORS[index].0;
      view! {
        <span role="listitem" data-tone=meta.tone>
          <b class="md-mono">{meta.anchor}</b>
          {move || kt_tracked(term)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-af-figure">
      <div class="md-af-figure-head">
        <span>{move || t("knowledge.af-figure-title")}</span>
        <span class="md-mono">{move || t("knowledge.ai-figure-scale-note")}</span>
      </div>
      <div
        class="md-af-figure-body"
        role="img"
        aria-label=move || t("knowledge.af-figure-aria")
      >
        <AfFigureSvg />
      </div>
      <div
        class="md-af-figure-legend"
        role="list"
        aria-label=move || t("knowledge.af-figure-legend-aria")
      >
        {legend}
      </div>
      <p class="md-af-figure-note">{move || t("knowledge.af-figure-note")}</p>
    </div>
  }
}
