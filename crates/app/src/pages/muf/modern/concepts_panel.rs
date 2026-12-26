//! 03 核心概念 / CONCEPTS：2 × 2 四张卡（`<720` 单列），OWF 卡带 85% 比例尺。
//!
//! 面板口径只留可读计数 `4 条`；术语与定义逐字，英文名与摘录键取自 `MUF_CONCEPT_META`。

use ham_web_core::muf::{MUF_CONCEPT_META, MUF_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::owf_scale::OwfScale;
use crate::kit_modern::knowledge_parts::{ConceptCardData, ConceptClasses, ModernConceptsPanel};
use crate::kit_modern::{ModernPanelFoot, PanelFootStyle};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let classes = ConceptClasses {
    grid: "md-muf-concept-grid",
    card: "md-muf-concept",
    top: "md-muf-concept-top",
    number: "md-muf-concept-no md-mono",
    en: "md-muf-concept-en md-mono",
    read: "md-muf-concept-key md-mono",
    read_value: None,
  };

  view! {
    <ModernConceptsPanel
      class="md-muf-concepts"
      classes=classes
      flush=true
      title_id="md-muf-concepts-title"
      title=TextValue::i18n("knowledge.muf-concepts-title")
      concepts=MUF_CONCEPTS
      readout=|index| {
        let meta = MUF_CONCEPT_META[index];
        ConceptCardData {
          no: format_ordinal(index),
          en: meta.en,
          read_label: None,
          read: meta.key,
          tone: Some(meta.tone.as_str()),
          glyph: None,
          content: meta.ratio.then(|| view! { <OwfScale /> }.into_any()),
        }
      }
    >
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || crate::i18n::t("knowledge.muf-concepts-foot")}
      </ModernPanelFoot>
    </ModernConceptsPanel>
  }
}
