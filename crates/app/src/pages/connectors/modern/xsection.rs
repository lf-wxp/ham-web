//! 页头接头剖面卡片：头行（`接头剖面 / CROSS-SECTION` + `COAX`）+ 剖面 SVG +
//! 5 项图例 + 读图注。
//!
//! 剖面只画中心针 / 介质 / 屏蔽 / 外护套 / 防水端面的相对位置，不按实物比例；
//! SVG 均 `aria-hidden`，可见图例与读图注承担说明。

use leptos::prelude::*;

use super::xsection_svg::CnXSectionSvg;
use crate::i18n::t;

/// 图例 5 项：色相键 / 词条键（`介质` 与电缆读数共用同一个词）。
const LEGEND: [(&str, &str); 5] = [
  ("gold", "knowledge.cn-xs-legend-core"),
  ("blue", "knowledge.cn-word-dielectric"),
  ("blue", "knowledge.cn-xs-legend-shield"),
  ("muted", "knowledge.cn-xs-legend-jacket"),
  ("accent", "knowledge.cn-xs-legend-face"),
];

#[component]
pub(super) fn CnXSection() -> impl IntoView {
  let legend = LEGEND
    .iter()
    .map(|&(tone, key)| {
      view! {
        <span role="listitem" data-tone=tone>
          <i aria-hidden="true"></i>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-cn-xsection">
      <div class="md-cn-xs-head">
        <span>{move || t("knowledge.cn-xs-title")}</span>
        <span class="md-mono">{move || t("knowledge.cn-xs-flag")}</span>
      </div>
      <div class="md-cn-xs-figure">
        <CnXSectionSvg />
      </div>
      <div
        class="md-cn-xs-legend"
        role="list"
        aria-label=move || t("knowledge.cn-xs-legend-aria")
      >
        {legend}
      </div>
      <p class="md-cn-xs-note">{move || t("knowledge.cn-xs-note")}</p>
    </div>
  }
}
