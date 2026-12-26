use leptos::prelude::*;

use super::{ConceptCardData, ConceptClasses, ModernConceptCard, item_count_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

/// 编号和英文名跨语言不变，读法键的标签和读数与术语、说明一起走知识库词典。
pub struct ConceptReadout {
  pub no: &'static str,
  pub en: &'static str,
  pub read_label: &'static str,
  pub read: &'static str,
}

impl From<ConceptReadout> for ConceptCardData {
  fn from(meta: ConceptReadout) -> Self {
    Self {
      no: meta.no.to_owned(),
      en: meta.en,
      read_label: Some(meta.read_label),
      read: meta.read,
      tone: None,
      glyph: None,
      content: None,
    }
  }
}

/// 短概念表的卡片和计数均按正文生成。普通卡只传读法键，带图的卡片另给插槽。
#[component]
pub fn ModernConceptsPanel<R: Into<ConceptCardData> + 'static>(
  class: &'static str,
  title_id: &'static str,
  title: TextValue,
  concepts: &'static [(&'static str, &'static str)],
  readout: fn(usize) -> R,
  #[prop(optional)] classes: ConceptClasses,
  #[prop(optional)] read_label_class: Option<&'static str>,
  #[prop(optional)] flush: bool,
  #[prop(optional)] children: Option<Children>,
) -> impl IntoView {
  let cards = concepts
    .iter()
    .enumerate()
    .map(|(index, &(term, text))| {
      view! {
        <ModernConceptCard
          classes=classes
          data=readout(index).into()
          term=term
          text=text
          read_label_class=read_label_class
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class=class
      title_tag=PanelTitleTag::H2
      flush=flush
      title_id=title_id
      aria_labelledby=title_id
      title=title
      meta=Signal::derive(move || item_count_text(concepts.len()))
    >
      <div class=classes.grid>{cards}</div>
      {children.map(|children| children())}
    </ModernPanel>
  }
}
