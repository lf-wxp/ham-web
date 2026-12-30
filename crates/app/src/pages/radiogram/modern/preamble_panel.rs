//! 03 报头字段：引言 + 三态图例 + 8 张字段卡（4 列 × 2 行）+ 检查注。
//!
//! 引言是 `RADIOGRAM_CONCEPTS[1]`（报头 Preamble）原文；图例与口径的 5 / 1 / 2
//! 由 `preamble_counts()` 从字段表派生。

use ham_web_core::radiogram_knowledge::{NTS_PREAMBLE_FIELDS, RADIOGRAM_CONCEPTS};
use leptos::prelude::*;

use super::PREAMBLE_ID;
use super::field_card::RgFieldCard;
use super::labels::{
  legend_auto_text, legend_optional_text, legend_required_text, preamble_meta_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RgPreamblePanel() -> impl IntoView {
  let cards = (0..NTS_PREAMBLE_FIELDS.len())
    .map(|index| view! { <RgFieldCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id=PREAMBLE_ID
      tabindex="-1"
      aria_labelledby="rg-preamble-title"
      title_id="rg-preamble-title"
      class="md-rg-preamble"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.rg-preamble-title")
      meta=TextValue::from(Signal::derive(preamble_meta_text))
    >
      <p class="md-rg-intro">
        {move || kt_tracked(RADIOGRAM_CONCEPTS[1].1)}
      </p>
      <div
        class="md-rg-legend"
        role="group"
        aria-label=move || t("knowledge.rg-legend-aria")
      >
        <span class="md-rg-legend-item" data-kind="req">
          <i aria-hidden="true"></i>
          {move || legend_required_text()}
        </span>
        <span class="md-rg-legend-item" data-kind="auto">
          <i aria-hidden="true"></i>
          {move || legend_auto_text()}
        </span>
        <span class="md-rg-legend-item" data-kind="opt">
          <i aria-hidden="true"></i>
          {move || legend_optional_text()}
        </span>
      </div>
      <div class="md-rg-pre-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.rg-preamble-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
