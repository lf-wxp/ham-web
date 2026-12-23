//! 04 核心概念面板：五张带读法键的概念卡（2 列，第 5 张整行；`<900` 单列）。
//!
//! 面板口径只留可读计数 `5 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::eme::EME_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::EmeConceptCard;
use super::item_count_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let cards = (0..EME_CONCEPTS.len())
    .map(|index| view! { <EmeConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-eme-concepts-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-eme-concepts-title"
      aria_labelledby="md-eme-concepts-title"
      title=TextValue::i18n("knowledge.eme-concepts-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(EME_CONCEPTS.len())))
    >
      <div class="md-eme-concept-grid">{cards}</div>
    </ModernPanel>
  }
}
