//! 01 核心概念：五个概念分 A 放大链（2）与 B 线性度与类别（3）两组，C5 为宽卡。
//!
//! 分组与组内顺序由 `PA_GROUPS` / `PA_CONCEPTS` 给出；面板说明与口径里的数量由源表与
//! 分组派生；五张关系图只画关系，不标读数。

use ham_web_core::amplifier::PA_GROUPS;
use leptos::prelude::*;

use super::concept_group::AmpGroup;
use super::labels::{concepts_intro_text, concepts_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AmpConceptsPanel() -> impl IntoView {
  let groups = PA_GROUPS
    .iter()
    .map(|group| view! { <AmpGroup group=*group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-amp-concepts-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-amp-concepts-title"
      aria_labelledby="md-amp-concepts-title"
      id="md-amp-concepts"
      title=TextValue::i18n("knowledge.amp-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <p class="md-amp-intro-p">{move || concepts_intro_text()}</p>
      <div class="md-amp-groups">{groups}</div>
    </ModernPanel>
  }
}
