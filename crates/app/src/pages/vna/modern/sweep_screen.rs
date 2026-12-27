//! 01 扫频屏卡片：头行（`扫频屏 / SWEEP` + `示意 · 非测量`）+ 440×250 扫频屏 +
//! 三项图例（S11 反射 / S21 传输 / MIN · 最低点）+ 读图注。
//!
//! 屏只画「S11 有最低点、S21 有通带」的形态，不标频率、插损、阻抗或回波损耗读数；
//! 图是语义图（`role="img"` + 完整 `aria-label`）。

use leptos::prelude::*;

use super::sweep_svg::VnaSweepSvg;
use crate::i18n::t;

/// 图例三项：色相 / 词条键。
const LEGEND: [(&str, &str); 3] = [
  ("blue", "knowledge.vna-screen-legend-s11"),
  ("green", "knowledge.vna-screen-legend-s21"),
  ("gold", "knowledge.vna-screen-legend-min"),
];

#[component]
pub(super) fn VnaSweepScreen() -> impl IntoView {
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
    <div class="md-vna-screen">
      <div class="md-vna-screen-head">
        <span>{move || t("knowledge.vna-screen-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-vna-screen-body">
        <VnaSweepSvg />
      </div>
      <div
        class="md-vna-screen-legend"
        role="list"
        aria-label=move || t("knowledge.vna-screen-legend-aria")
      >
        {legend}
      </div>
      <p class="md-vna-figure-note">{move || t("knowledge.vna-screen-note")}</p>
    </div>
  }
}
