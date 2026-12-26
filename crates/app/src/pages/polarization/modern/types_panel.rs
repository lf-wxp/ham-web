//! 01 四类极化面板：四张极化板（编号 / 英文 / 波前字形 / 名称 / 说明 / 读法键）+ 脚注。

use ham_web_core::polarization::POLARIZATION_TYPES;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::type_glyph::PolTypeGlyph;
use super::{TYPE_EN, TYPE_KINDS, TYPE_READ, TYPE_READ_K, TYPE_TONES, types_meta_text};
use crate::i18n::t;
use crate::kit_modern::knowledge_parts::{ConceptCardData, ConceptClasses, ModernConceptCard};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PolTypesPanel() -> impl IntoView {
  let classes = ConceptClasses {
    grid: "md-pol-type-grid",
    card: "md-pol-type",
    top: "md-pol-type-top",
    number: "md-pol-type-no md-mono",
    en: "md-pol-type-en md-mono",
    read: "md-pol-type-read",
    read_value: Some("md-mono"),
  };
  let cards = POLARIZATION_TYPES
    .iter()
    .enumerate()
    .map(|(index, &(term, text))| {
      let data = ConceptCardData {
        no: format_ordinal(index),
        en: TYPE_EN[index],
        read_label: Some(TYPE_READ_K[index]),
        read: TYPE_READ[index],
        tone: Some(TYPE_TONES[index]),
        glyph: Some(view! { <PolTypeGlyph index=index /> }.into_any()),
        content: None,
      };
      view! {
        <ModernConceptCard
          classes=classes
          data=data
          term=term
          text=text
          read_label_class=Some("md-pol-type-read-k")
          kind=TYPE_KINDS[index]
          i18n_labels=true
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pol-types"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pol-types-title"
      aria_labelledby="md-pol-types-title"
      id="md-pol-types"
      title=TextValue::i18n("knowledge.pol-types-title")
      meta=TextValue::from(Signal::derive(types_meta_text))
    >
      <div class=classes.grid>{cards}</div>
      <ModernPanelFoot>
        {move || t("knowledge.pol-types-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
