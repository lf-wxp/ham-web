//! 01 原理链面板：说明 + 4 张因果链卡（排列 → 叠加 → 增益 → 控相）+ 脚注。

use ham_web_core::antenna_array::ARRAY_CONCEPTS;
use leptos::prelude::*;

use super::concept_card::ConceptCard;
use super::primer_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConceptChain() -> impl IntoView {
  let cards = (0..ARRAY_CONCEPTS.len())
    .map(|index| view! { <ConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-aa-primer"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-aa-primer-title"
      aria_labelledby="md-aa-primer-title"
      id="md-aa-primer"
      title=TextValue::i18n("knowledge.aa-primer-title")
      meta=TextValue::from(Signal::derive(primer_meta_text))
    >
      <p class="md-aa-intro">{move || t("knowledge.aa-primer-intro")}</p>
      <div class="md-aa-chain">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.aa-primer-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
