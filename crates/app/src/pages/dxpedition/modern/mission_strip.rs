//! 页头右栏「远征条」：出发点 → 稀有 / 无人的虚线航迹、WHY / CREW / FUND / LOG 四行摘要
//! 与底部边界提示。
//!
//! 四行都是 D1–D5 的摘词，不是实时读数；航线只画方向，不写呼号、日期、频率或具体地点。
//! 整块是示意组合，`aria-label` 给出读法，内部文字仍可见。

use ham_web_core::dxpedition::DXPED_STRIP_ROWS;
use leptos::prelude::*;

use super::labels::strip_row_text;
use super::route_line::DxpRouteLine;
use crate::i18n::t;

#[component]
pub(super) fn DxpMissionStrip() -> impl IntoView {
  view! {
    <div
      class="md-dxp-strip"
      role="group"
      aria-label=move || t("knowledge.dxp-strip-aria")
    >
      <div class="md-dxp-strip-head">
        <span>{move || t("knowledge.dxp-strip-title")}</span>
        <span class="md-mono">{move || t("knowledge.dxp-schematic")}</span>
      </div>
      <div class="md-dxp-strip-route">
        <span class="md-dxp-strip-node">
          <i aria-hidden="true"></i>
          <b>{move || t("knowledge.dxp-origin")}</b>
          <em class="md-mono">"ORIGIN"</em>
        </span>
        <span class="md-dxp-strip-line" aria-hidden="true">
          <DxpRouteLine kind="strip" />
        </span>
        <span class="md-dxp-strip-node" data-end="1">
          <i aria-hidden="true"></i>
          <b>{move || t("knowledge.dxp-target")}</b>
          <em class="md-mono">"TARGET"</em>
        </span>
      </div>
      <div class="md-dxp-strip-rows">
        {move || {
          DXPED_STRIP_ROWS
            .iter()
            .map(|row| {
              view! {
                <div class="md-dxp-strip-row" data-tone=row.tone>
                  <span class="md-mono">{row.label}</span>
                  <b>{strip_row_text(row.text)}</b>
                </div>
              }
            })
            .collect_view()
        }}
      </div>
      <div class="md-dxp-strip-foot">
        <span class="md-mono">"TEMP STATION"</span>
        <span>{move || t("knowledge.dxp-strip-foot-note")}</span>
      </div>
    </div>
  }
}
