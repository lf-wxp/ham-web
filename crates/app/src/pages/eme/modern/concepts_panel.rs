//! 04 核心概念面板：五张带读法键的概念卡（2 列，第 5 张整行；`<900` 单列）。
//!
//! 面板口径只留可读计数 `5 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::eme::{EME_CONCEPT_META, EME_CONCEPTS};
use leptos::prelude::*;

use crate::kit_modern::knowledge_parts::{ConceptReadout, ModernConceptsPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  view! {
    <ModernConceptsPanel
      class="md-eme-concepts-panel"
      title_id="md-eme-concepts-title"
      title=TextValue::i18n("knowledge.eme-concepts-title")
      concepts=EME_CONCEPTS
      readout=|index| {
        let meta = EME_CONCEPT_META[index];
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
