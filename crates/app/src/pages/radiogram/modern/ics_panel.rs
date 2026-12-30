//! 06 ICS-213 字段：引言 + 纸面表单（8 格，收发两列半行、其余整行）+ 生成器出口。
//!
//! 引言是 `RADIOGRAM_CONCEPTS[5]`（ICS-213）原文；脚注含第 4 条要点与跨页链接
//! `/tools#radiogram`（生成 / 校验 / 复制都在那一页，本页不搬入生成器）。

use ham_web_core::radiogram_knowledge::{ICS213_FIELDS, RADIOGRAM_CONCEPTS, RADIOGRAM_TIPS};
use leptos::prelude::*;

use super::ICS_ID;
use super::ics_cell::RgIcsCell;
use super::labels::{ics_grid_aria_text, ics_meta_text, ics_sheet_count_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RgIcsPanel() -> impl IntoView {
  let cells = (0..ICS213_FIELDS.len())
    .map(|index| view! { <RgIcsCell index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id=ICS_ID
      tabindex="-1"
      aria_labelledby="rg-ics-title"
      title_id="rg-ics-title"
      class="md-rg-ics"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.rg-ics-title")
      meta=TextValue::from(Signal::derive(ics_meta_text))
    >
      <p class="md-rg-intro">
        {move || kt_tracked(RADIOGRAM_CONCEPTS[5].1)}
      </p>
      <div class="md-rg-ics-sheet">
        <div class="md-rg-ics-head">
          <span class="md-rg-ics-kicker md-mono">
            {move || t("knowledge.rg-ics-sheet-kicker")}
          </span>
          <span class="md-rg-ics-sheet-title">
            {move || t("knowledge.rg-ics-sheet-title")}
          </span>
          <span class="md-rg-ics-count md-mono">
            {move || ics_sheet_count_text()}
          </span>
        </div>
        <div
          class="md-rg-ics-grid"
          role="group"
          aria-label=ics_grid_aria_text
        >
          {cells}
        </div>
      </div>
      <ModernPanelFoot>
        <span class="md-rg-ics-foot-text">
          {move || kt_tracked(RADIOGRAM_TIPS[3])}
        </span>
        <span class="md-rg-ics-exit">
          <a class="md-link" href="/tools#radiogram">
            {move || t("knowledge.rg-ics-exit-link")}
            <ModernIcon kind=MIcon::ArrowRight />
          </a>
          <span class="md-rg-ics-exit-note">
            {move || t("knowledge.rg-ics-exit-note")}
          </span>
        </span>
      </ModernPanelFoot>
    </ModernPanel>
  }
}
