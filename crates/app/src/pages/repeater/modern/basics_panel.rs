//! 01 中继原理 / REPEATER BASICS：导语 + 2×2 概念卡 + 读图注。
//!
//! 四条概念来自 `ham_web_core::repeater::REPEATER_CONCEPTS`，说明整句经
//! `kt_tracked` 走知识库词典；卡片里的语义形状 `aria-hidden`，正文是唯一语义来源。

use ham_web_core::repeater::REPEATER_CONCEPTS;
use leptos::prelude::*;

use super::labels::basics_meta_text;
use super::principle_card::RptPrincipleCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RptBasicsPanel() -> impl IntoView {
  let cards = (0..REPEATER_CONCEPTS.len())
    .map(|index| view! { <RptPrincipleCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id="rpt-basics"
      class="md-rpt-basics-panel"
      title_tag=PanelTitleTag::H2
      title_id="rpt-basics-title"
      aria_labelledby="rpt-basics-title"
      title=TextValue::i18n("knowledge.rpt-basics-title")
      meta=TextValue::from(Signal::derive(basics_meta_text))
    >
      <p class="md-rpt-intro">{move || t("knowledge.rpt-basics-intro")}</p>
      <div class="md-rpt-basics">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.rpt-basics-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
