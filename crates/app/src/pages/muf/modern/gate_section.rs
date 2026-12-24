//! 页头右栏「频率闸门 / BAND GATE」：340×150 闸门尺 + 三段图例 + 读图注，`<720` 收成三段尺。
//!
//! 闸门只表 LUF / OWF / MUF 三者的关系与 10 个 HF 波段的位置，不表示当前路径的读数；
//! SVG 由 `MufGateSvg` 按自身宽度重绘（几何在 `ham_web_core::page_head_svg::muf_gate_geometry`）。

use ham_web_core::voacap::HF_BANDS;
use leptos::prelude::*;

use super::gate_svg::MufGateSvg;
use super::{band_count_text, gate_note_text};
use crate::i18n::t;

#[component]
pub(super) fn MufGateSection() -> impl IntoView {
  view! {
    <div class="md-muf-inst">
      <div class="md-muf-tags">
        <span class="md-muf-tag" data-tone="accent">
          {move || t("knowledge.muf-tag-local")}
        </span>
        <span class="md-muf-tag" data-tone="blue">
          {move || t("knowledge.muf-tag-api")}
        </span>
      </div>
      <div class="md-muf-gate">
        <div class="md-muf-gate-head">
          <span>{move || t("knowledge.muf-gate-title")}</span>
          <span class="md-mono">{move || band_count_text(HF_BANDS.len())}</span>
        </div>
        <div class="md-muf-gate-figure">
          <MufGateSvg />
        </div>
        <div class="md-muf-gate-legend">
          <span data-tone="gold">
            <i></i>
            {move || t("knowledge.muf-gate-legend-luf")}
          </span>
          <span data-tone="accent">
            <i></i>
            {move || t("knowledge.muf-gate-legend-owf")}
          </span>
          <span data-tone="blue">
            <i></i>
            {move || t("knowledge.muf-gate-legend-muf")}
          </span>
        </div>
        <p class="md-muf-gate-note">{move || gate_note_text()}</p>
      </div>
      <div
        class="md-muf-gate-lite"
        role="group"
        aria-label=move || t("knowledge.muf-lite-aria")
      >
        <span>
          <i class="md-mono">"LUF"</i>
          <b>{move || t("knowledge.muf-lite-luf")}</b>
        </span>
        <span>
          <i class="md-mono">"OWF"</i>
          <b>{move || t("knowledge.muf-lite-owf")}</b>
        </span>
        <span>
          <i class="md-mono">"MUF"</i>
          <b>{move || t("knowledge.muf-lite-muf")}</b>
        </span>
      </div>
    </div>
  }
}
