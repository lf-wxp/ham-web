use leptos::prelude::*;

use super::{item_count_text, translated};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

/// 编号和英文名跨语言不变，读法键的标签和读数与术语、说明一起走知识库词典。
pub struct ConceptReadout {
  pub no: &'static str,
  pub en: &'static str,
  pub read_label: &'static str,
  pub read: &'static str,
}

/// 仅适用于带读法键的短概念表，卡片和条数都按正文表生成。
#[component]
pub fn ModernConceptsPanel(
  class: &'static str,
  title_id: &'static str,
  title: TextValue,
  concepts: &'static [(&'static str, &'static str)],
  readout: fn(usize) -> ConceptReadout,
  #[prop(optional)] read_label_class: Option<&'static str>,
) -> impl IntoView {
  let cards = concepts
    .iter()
    .enumerate()
    .map(|(index, &(term, text))| {
      let meta = readout(index);
      view! {
        <article class="md-knowledge-concept">
          <div class="md-knowledge-top">
            <span class="md-knowledge-no md-mono">{meta.no}</span>
            <span class="md-knowledge-en md-mono">{meta.en}</span>
          </div>
          <h3>{translated(term)}</h3>
          <p>{translated(text)}</p>
          <div class="md-knowledge-read">
            <span class=read_label_class>{translated(meta.read_label)}</span>
            <b>{translated(meta.read)}</b>
          </div>
        </article>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class=class
      title_tag=PanelTitleTag::H2
      title_id=title_id
      aria_labelledby=title_id
      title=title
      meta=Signal::derive(move || item_count_text(concepts.len()))
    >
      <div class="md-knowledge-grid">{cards}</div>
    </ModernPanel>
  }
}
