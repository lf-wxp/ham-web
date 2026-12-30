//! 01 两种格式：NTS Radiogram 与 ICS-213 两张卡，中间一条虚线轴 +「不互通」胶囊。
//!
//! 两卡的说明原文来自 `RADIOGRAM_CONCEPTS`（第 1、6 条）；底部链接跳 02 / 06；
//! 面板脚注是第 4 条要点（两套格式不互通）。

use ham_web_core::radiogram_knowledge::RADIOGRAM_TIPS;
use leptos::prelude::*;

use super::FORMATS_ID;
use super::format_card::RgFormatCard;
use super::labels::formats_meta_text;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RgFormatsPanel(on_jump: Callback<&'static str>) -> impl IntoView {
  view! {
    <ModernPanel
      id=FORMATS_ID
      tabindex="-1"
      aria_labelledby="rg-formats-title"
      title_id="rg-formats-title"
      class="md-rg-formats"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.rg-formats-title")
      meta=TextValue::from(Signal::derive(formats_meta_text))
    >
      <div class="md-rg-formats-body">
        <RgFormatCard index=0 on_jump=on_jump />
        <div
          class="md-rg-axis"
          role="separator"
          aria-label=move || t("knowledge.rg-axis-aria")
        >
          <span class="md-rg-axis-line" aria-hidden="true"></span>
          <span class="md-rg-axis-tag">{move || t("knowledge.rg-axis-tag")}</span>
          <span class="md-rg-axis-line" aria-hidden="true"></span>
        </div>
        <RgFormatCard index=1 on_jump=on_jump />
      </div>
      <ModernPanelFoot>{move || kt_tracked(RADIOGRAM_TIPS[3])}</ModernPanelFoot>
    </ModernPanel>
  }
}
