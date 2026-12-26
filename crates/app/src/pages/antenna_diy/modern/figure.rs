//! 页头长度关系图：四行原文数值（`143/f`、`71.5/f`、`3λ/4 · 1λ/4`、`0.52 / 0.47 / 0.44λ`）
//! 与对应轨型，外加 2:1 图例与读图注。
//!
//! 只有图题与四条关系是 `role="img"` 带完整读屏说明（条与刻度只表示关系、不是比例尺；
//! 不代入频率、不画米数）；图例与读图注放在图像之外，读屏可把两段可见文字单独读出来。

use ham_web_core::antenna_diy::{DIY_RELATIONS, diy_ratio_legend, diy_same_origin_formula};
use leptos::prelude::*;

use super::figure_row::AdFigureRow;
use crate::i18n::t;

#[component]
pub(super) fn AdFigure() -> impl IntoView {
  let rows = DIY_RELATIONS
    .iter()
    .map(|&relation| view! { <AdFigureRow relation=relation /> })
    .collect_view();

  view! {
    <div class="md-ad-figure">
      <div class="md-ad-figure-plot" role="img" aria-label=move || t("knowledge.ad-figure-aria")>
        <div class="md-ad-figure-head">
          <span>{move || t("knowledge.ad-figure-title")}</span>
          <span class="md-mono">{diy_same_origin_formula()}</span>
        </div>
        <div class="md-ad-figure-rows" aria-hidden="true">
          {rows}
        </div>
      </div>
      <div class="md-ad-figure-legend">
        <span>
          <i class="md-ad-lg-ratio" aria-hidden="true"></i>
          <b class="md-mono">{diy_ratio_legend()}</b>
        </span>
        <span>
          <i class="md-ad-lg-lambda" aria-hidden="true"></i>
          {move || t("knowledge.ad-fig-legend-lambda")}
        </span>
      </div>
      <p class="md-ad-figure-note">{move || t("knowledge.ad-figure-note")}</p>
    </div>
  }
}
