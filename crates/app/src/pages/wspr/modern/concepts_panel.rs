//! 01 核心概念面板：三张概念卡横向成链（`<1024` 纵向成链）。
//!
//! 面板口径只留可读计数 `3 条`；术语与说明逐字，读法键只摘原文里的词与数字。

use ham_web_core::wspr::{WP_CONCEPT_META, WSPR_CONCEPTS};
use leptos::prelude::*;

use super::concept_glyph::WpConceptGlyph;
use crate::i18n::t;
use crate::kit_modern::ModernPanelFoot;
use crate::kit_modern::knowledge_parts::{ConceptCardData, ConceptClasses, ModernConceptsPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn WpConceptsPanel() -> impl IntoView {
  let classes = ConceptClasses {
    grid: "md-wp-concept-grid",
    card: "md-wp-concept",
    top: "md-wp-c-top",
    number: "md-wp-c-no md-mono",
    en: "md-wp-c-en md-mono",
    read: "md-wp-c-read",
    read_value: Some("md-mono"),
  };

  view! {
    <ModernConceptsPanel
      class="md-wp-concepts"
      classes=classes
      flush=true
      title_id="md-wp-concepts-title"
      title=TextValue::i18n("knowledge.ms-concepts-title")
      concepts=WSPR_CONCEPTS
      read_label_class="md-wp-c-read-k"
      readout=|index| {
        let meta = WP_CONCEPT_META[index];
        let glyph = view! {
          <span class="md-wp-c-glyph" aria-hidden="true">
            <WpConceptGlyph kind=meta.glyph />
          </span>
        };
        ConceptCardData {
          no: meta.no.to_owned(),
          en: meta.en,
          read_label: Some(meta.read_label),
          read: meta.read,
          tone: Some(meta.tone.as_str()),
          glyph: Some(glyph.into_any()),
          content: None,
        }
      }
    >
      <ModernPanelFoot>
        {move || t("knowledge.wspr-concepts-foot")}
      </ModernPanelFoot>
    </ModernConceptsPanel>
  }
}
