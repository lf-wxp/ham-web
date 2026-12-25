//! 转换示意卡片：卡片头（`转换示意 / BALANCE` + `N1 : N2`）+ SVG 示意 + 两条 legend + 图注。

use leptos::prelude::*;

use super::figure_svg::BnFigureSvg;
use crate::i18n::t;

#[component]
pub(super) fn BnFigure() -> impl IntoView {
  view! {
    <div class="md-bn-figure">
      <div class="md-bn-figure-head">
        <span>{move || t("knowledge.bn-figure-title")}</span>
        <span class="md-mono">"N1 : N2"</span>
      </div>
      <div
        class="md-bn-figure-body"
        role="img"
        aria-label=move || t("knowledge.bn-figure-aria")
      >
        <BnFigureSvg />
      </div>
      <div
        class="md-bn-figure-legend"
        role="list"
        aria-label=move || t("knowledge.bn-fig-legend-aria")
      >
        <span role="listitem">
          <b class="md-mono">"BALUN"</b>
          {move || t("knowledge.bn-fig-leg-balun")}
        </span>
        <span role="listitem">
          <b class="md-mono">"UNUN"</b>
          {move || t("knowledge.bn-fig-leg-unun")}
        </span>
      </div>
      <p class="md-bn-figure-note">{move || t("knowledge.bn-figure-note")}</p>
    </div>
  }
}
