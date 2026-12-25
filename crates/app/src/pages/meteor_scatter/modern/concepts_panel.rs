//! 01 核心概念面板：四张概念卡（2 × 2，`<900` 单列）。
//!
//! 面板口径只留可读计数 `4 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::meteor_scatter::{MS_CONCEPT_META, MS_CONCEPTS};
use leptos::prelude::*;

use crate::kit_modern::knowledge_parts::{ConceptReadout, ModernConceptsPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  view! {
    <ModernConceptsPanel
      class="md-ms-concepts"
      title_id="md-ms-concepts-title"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      concepts=MS_CONCEPTS
      read_label_class="md-mono"
      readout=|index| {
        let meta = MS_CONCEPT_META[index];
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
