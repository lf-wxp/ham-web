//! 01 核心概念面板：六张概念卡（2 × 3，`<720` 单列）。
//!
//! 面板口径只留可读计数 `6 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::aurora::{AU_CONCEPT_META, AURORA_CONCEPTS};
use leptos::prelude::*;

use crate::kit_modern::knowledge_parts::{ConceptReadout, ModernConceptsPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn AuConceptsPanel() -> impl IntoView {
  view! {
    <ModernConceptsPanel
      class="md-au-concepts"
      title_id="md-au-concepts-title"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      concepts=AURORA_CONCEPTS
      readout=|index| {
        let meta = AU_CONCEPT_META[index];
        ConceptReadout {
          no: meta.no,
          en: meta.en,
          read_label: meta.read_label,
          read: meta.read,
        }
      }
    />
  }
}
