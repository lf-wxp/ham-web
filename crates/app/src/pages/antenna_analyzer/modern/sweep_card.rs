//! 03 左侧扫频卡：头行（`扫频 / SWEEP` + `示意 · 非测量`）+ SWR–f 扫频示意 +
//! 三枚图例 + 读图注。
//!
//! 曲线最低处为谐振点，`2:1` 虚线以下的一段为带宽；绿色带表示 ≤ 2:1 的区间。
//! 只画「最低处是谐振、≤ 2:1 的范围是带宽」两件事，服务应用 01 / 02，
//! 不标频率与驻波读数。SVG 是语义图（`role="img"` + 完整 `aria-label`）。

use leptos::prelude::*;

use super::sweep_svg::AnzSweepSvg;
use crate::i18n::t;

/// 扫频图三枚图例：色相键 / 词条键，按图例顺序（曲线词条复用天线调试页）。
const LEGEND: [(&str, &str); 3] = [
  ("blue", "knowledge.at-sweep-legend-curve"),
  ("accent", "knowledge.anz-sweep-legend-resonance"),
  ("green", "knowledge.anz-sweep-legend-band"),
];

#[component]
pub(super) fn AnzSweepCard() -> impl IntoView {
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
    <div class="md-anz-sweep">
      <div class="md-anz-card-head">
        <span>{move || t("knowledge.at-sweep-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-anz-sweep-body">
        <AnzSweepSvg />
      </div>
      <div
        class="md-anz-sweep-legend"
        role="list"
        aria-label=move || t("knowledge.at-sweep-legend-aria")
      >
        {legend}
      </div>
      <p class="md-anz-card-note">{move || t("knowledge.anz-sweep-note")}</p>
    </div>
  }
}
