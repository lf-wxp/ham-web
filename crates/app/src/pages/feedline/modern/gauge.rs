//! 页头驻波表面板：面板头 + 五档刻度示意 + 三档图例 + 读图注。
//!
//! 图形只画档位与反射功率百分比；图形按自身宽度重绘，图注说明不是测量结果。

use leptos::prelude::*;

use ham_web_core::feedline::feedline_number;

use super::gauge_count_text;
use super::gauge_svg::FlGaugeSvg;
use crate::i18n::{decimal_comma, t};

/// 三档图例：短档位 / 状态词条键 / 色相（1.0 完全匹配 / 2.0 多数电台 / >3 需检查）。
const LEGEND: [(&str, &str, &str); 3] = [
  ("1.0", "knowledge.fl-state-match", "green"),
  ("2.0", "knowledge.fl-state-most-rigs", "gold"),
  (">3", "knowledge.fl-state-check", "red"),
];

#[component]
pub(super) fn FlGauge() -> impl IntoView {
  let legend = LEGEND
    .iter()
    .map(|&(no, key, tone)| {
      view! {
        <span role="listitem" data-tone=tone>
          <i aria-hidden="true"></i>
          <b class="md-mono">{move || feedline_number(no, decimal_comma())}</b>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-fl-gauge">
      <div class="md-fl-gauge-head">
        <span>{move || t("knowledge.fl-gauge-title")}</span>
        <span class="md-mono">{move || gauge_count_text()}</span>
      </div>
      <div class="md-fl-gauge-figure">
        <FlGaugeSvg />
      </div>
      <div
        class="md-fl-gauge-legend"
        role="list"
        aria-label=move || t("knowledge.fl-gauge-legend-aria")
      >
        {legend}
      </div>
      <p class="md-fl-gauge-note">{move || t("knowledge.fl-gauge-note")}</p>
    </div>
  }
}
