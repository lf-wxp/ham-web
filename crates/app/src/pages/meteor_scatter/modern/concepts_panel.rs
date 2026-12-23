//! 01 核心概念面板：四张概念卡（2 × 2，`<900` 单列）。
//!
//! 面板口径只留可读计数 `4 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::meteor_scatter::MS_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::MsConceptCard;
use super::item_count_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let cards = (0..MS_CONCEPTS.len())
    .map(|index| view! { <MsConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ms-concepts"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-ms-concepts-title"
      aria_labelledby="md-ms-concepts-title"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(MS_CONCEPTS.len())))
    >
      <div class="md-ms-concept-grid">{cards}</div>
    </ModernPanel>
  }
}
