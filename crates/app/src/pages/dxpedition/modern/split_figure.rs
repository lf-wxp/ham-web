//! split 示意：远征台发射与指定收听两条平行车道。
//!
//! 车道条用红色 / 绿色与文字 `✕` / `✓` 双通道表达「不能 / 只能」，不标具体频率、
//! 偏移或模式；整块带 `aria-label` 说明读法。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn DxpSplitFigure() -> impl IntoView {
  view! {
    <aside
      class="md-dxp-split"
      role="group"
      aria-label=move || t("knowledge.dxp-split-aria")
    >
      <div class="md-dxp-split-head">
        <span class="md-mono">"SPLIT WINDOW"</span>
        <span class="md-mono">{move || t("knowledge.dxp-schematic")}</span>
      </div>
      <h3 class="md-dxp-split-title">{move || t("knowledge.dxp-split-lanes")}</h3>
      <div class="md-dxp-split-lane" data-kind="tx">
        <span class="md-dxp-split-tag md-mono">{move || t("knowledge.dxp-split-tx")}</span>
        <span class="md-dxp-split-line" aria-hidden="true"></span>
        <span class="md-dxp-split-mark">{move || t("knowledge.dxp-split-mark-no")}</span>
      </div>
      <div class="md-dxp-split-lane" data-kind="rx">
        <span class="md-dxp-split-tag md-mono">{move || t("knowledge.dxp-split-rx")}</span>
        <span class="md-dxp-split-line" aria-hidden="true"></span>
        <span class="md-dxp-split-mark">{move || t("knowledge.dxp-split-mark-yes")}</span>
      </div>
      <p class="md-dxp-split-note">{move || t("knowledge.dxp-split-note")}</p>
    </aside>
  }
}
