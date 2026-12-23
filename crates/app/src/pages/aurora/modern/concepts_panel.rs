//! 01 核心概念面板：六张概念卡（2 × 3，`<720` 单列）。
//!
//! 面板口径只留可读计数 `6 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::aurora::AURORA_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::AuConceptCard;
use super::item_count_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AuConceptsPanel() -> impl IntoView {
  let cards = (0..AURORA_CONCEPTS.len())
    .map(|index| view! { <AuConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-au-concepts"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-au-concepts-title"
      aria_labelledby="md-au-concepts-title"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(AURORA_CONCEPTS.len())))
    >
      <div class="md-au-concept-grid">{cards}</div>
    </ModernPanel>
  }
}
