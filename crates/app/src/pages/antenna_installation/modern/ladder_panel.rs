//! 01 支撑方式面板：说明 + S1–S3 三级阶梯。
//!
//! 标题与口径走 `ModernPanel` 默认正文内距（四向 14px）；行间以虚线分隔，
//! 不是三张互不相干的卡片。

use ham_web_core::antenna_installation::INSTALL_SUPPORTS;
use leptos::prelude::*;

use super::labels::ladder_meta_text;
use super::ladder_row::AiLadderRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AiLadderPanel() -> impl IntoView {
  let rows = (0..INSTALL_SUPPORTS.len())
    .map(|index| view! { <AiLadderRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ai-ladder"
      title_tag=PanelTitleTag::H2
      title_id="md-ai-ladder-title"
      aria_labelledby="md-ai-ladder-title"
      id="md-ai-ladder"
      title=TextValue::i18n("knowledge.ai-ladder-title")
      meta=TextValue::from(Signal::derive(ladder_meta_text))
    >
      <p class="md-ai-intro">{move || t("knowledge.ai-ladder-intro")}</p>
      <div
        class="md-ai-rungs"
        role="list"
        aria-label=move || t("knowledge.ai-ladder-aria")
      >
        {rows}
      </div>
    </ModernPanel>
  }
}
