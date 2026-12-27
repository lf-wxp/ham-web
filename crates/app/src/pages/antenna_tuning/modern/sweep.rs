//! 页头扫频示意卡片：卡片头（`扫频 / SWEEP` + `示意 · 非测量`）+ `role="img"` SVG 区 +
//! 三项图例 + 读图注。
//!
//! 只有图题下的 SVG 区是 `role="img"` 带完整读屏说明；图例与读图注在它外面，
//! 读屏可当普通文字读出。图只画「谐振点最低、偏低偏长、偏高偏短」的关系，不标频率与读数。

use leptos::prelude::*;

use super::labels::SWEEP_LEGEND;
use super::sweep_svg::AtSweepSvg;
use crate::i18n::t;

#[component]
pub(super) fn AtSweep() -> impl IntoView {
  let legend = SWEEP_LEGEND
    .iter()
    .map(|&(key, tone)| {
      view! {
        <span role="listitem" data-tone=tone>
          <i aria-hidden="true"></i>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-at-sweep">
      <div class="md-at-sweep-head">
        <span>{move || t("knowledge.at-sweep-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div
        class="md-at-sweep-body"
        role="img"
        aria-label=move || t("knowledge.at-sweep-aria")
      >
        <AtSweepSvg />
      </div>
      <div
        class="md-at-sweep-legend"
        role="list"
        aria-label=move || t("knowledge.at-sweep-legend-aria")
      >
        {legend}
      </div>
      <p class="md-at-sweep-note">{move || t("knowledge.at-sweep-note")}</p>
    </div>
  }
}
