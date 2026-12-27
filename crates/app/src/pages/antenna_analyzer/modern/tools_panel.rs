//! 01 测量工具面板：导语 + 三张仪表卡 + 选型条。
//!
//! 设计板脚注是来源说明，按「设计期说明文字不进产品页」的口径不进产品；面板走
//! `ModernPanel` 默认 14px 正文内距，卡片各自带边框与内距，不另叠面板内距。

use ham_web_core::antenna_analyzer::ANALYZER_TOOLS;
use leptos::prelude::*;

use super::labels::{tool_guide_text, tools_meta_text};
use super::tool_card::AnzToolCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AnzToolsPanel() -> impl IntoView {
  let cards = (0..ANALYZER_TOOLS.len())
    .map(|index| view! { <AnzToolCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-anz-tools"
      title_tag=PanelTitleTag::H2
      title_id="md-anz-tools-title"
      aria_labelledby="md-anz-tools-title"
      id="md-anz-tools"
      title=TextValue::i18n("knowledge.anz-tools-title")
      meta=TextValue::from(Signal::derive(tools_meta_text))
    >
      <p class="md-anz-intro">{move || t("knowledge.anz-tools-intro")}</p>
      <div class="md-anz-tools-grid">{cards}</div>
      <div class="md-anz-tool-guide">
        <span class="md-anz-guide-label md-mono">{move || t("knowledge.anz-select-label")}</span>
        <span class="md-anz-guide-text">{move || tool_guide_text()}</span>
      </div>
    </ModernPanel>
  }
}
