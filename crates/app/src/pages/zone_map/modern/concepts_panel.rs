//! 常识面板：5 条分区概念（逐条编号，第 05 条「地图的近似性」金底）。

use ham_web_core::zone::ZONE_CONCEPTS;
use leptos::prelude::*;

use super::concept_row::ZnConceptRow;
use crate::i18n::t;
use crate::kit_modern::knowledge_parts;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

pub(super) const CONCEPTS_ID: &str = "md-zn-concepts";
pub(super) const CONCEPTS_TITLE_ID: &str = "md-zn-concepts-title";

#[component]
pub(super) fn ZnConcepts() -> impl IntoView {
  let rows = (0..ZONE_CONCEPTS.len())
    .map(|index| view! { <ZnConceptRow index=index /> })
    .collect_view();
  let count = ZONE_CONCEPTS.len();
  let meta = TextValue::from(Signal::derive(move || {
    knowledge_parts::item_count_text(count)
  }));

  view! {
    <ModernPanel
      class="md-zn-panel md-zn-concepts"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=CONCEPTS_TITLE_ID
      id=CONCEPTS_ID
      aria_labelledby=CONCEPTS_TITLE_ID
      title=Signal::derive(move || t("knowledge.zn-concepts-panel"))
      meta=meta
    >
      <div class="md-zn-concepts-body">{rows}</div>
    </ModernPanel>
  }
}
