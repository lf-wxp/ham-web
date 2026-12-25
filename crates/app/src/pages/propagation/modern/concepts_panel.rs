//! 03 关键概念：两列 5 行索引（序号 + 分类 + 术语键 + 术语 + 定义）。
//!
//! 术语与定义取自 `CONCEPTS`（顺序不变）；序号、分类、术语键与语义色取自 `CONCEPT_META`。

use ham_web_core::propagation::{CONCEPT_META, CONCEPTS};
use leptos::prelude::*;

use super::{concepts_meta_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let items = (0..CONCEPTS.len())
    .map(|index| {
      let (term, desc) = CONCEPTS[index];
      let meta = CONCEPT_META[index];
      let no = format!("{:02}", index + 1);
      view! {
        <article class="md-pr-concept" data-tone=meta.tone.as_str()>
          <span class="md-pr-concept-no md-mono" aria-hidden="true">{no}</span>
          <div class="md-pr-concept-main">
            <div class="md-pr-concept-top">
              <span class="md-pr-concept-cat">{translated(meta.category)}</span>
              <span class="md-pr-concept-key md-mono">{translated(meta.key)}</span>
            </div>
            <h3>{translated(term)}</h3>
            <p>{translated(desc)}</p>
          </div>
        </article>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pr-concepts"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pr-concepts-title"
      aria_labelledby="md-pr-concepts-title"
      title=TextValue::i18n("knowledge.prp-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <div class="md-pr-concept-grid">{items}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.prp-concepts-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
