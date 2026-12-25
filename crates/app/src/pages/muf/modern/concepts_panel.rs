//! 03 核心概念 / CONCEPTS：2 × 2 四张卡（`<720` 单列），OWF 卡带 85% 比例尺。
//!
//! 面板口径只留可读计数 `4 条`；术语与定义逐字，英文名与摘录键取自 `MUF_CONCEPT_META`。

use ham_web_core::muf::MUF_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::MufConceptCard;
use super::concepts_meta_text;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let cards = (0..MUF_CONCEPTS.len())
    .map(|index| view! { <MufConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-muf-concepts"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-muf-concepts-title"
      aria_labelledby="md-muf-concepts-title"
      title=TextValue::i18n("knowledge.muf-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <div class="md-muf-concept-grid">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || crate::i18n::t("knowledge.muf-concepts-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
