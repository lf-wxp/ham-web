//! 01 四类极化面板：四张极化板（编号 / 英文 / 波前字形 / 名称 / 说明 / 读法键）+ 脚注。

use ham_web_core::polarization::POLARIZATION_TYPES;
use leptos::prelude::*;

use super::type_card::PolTypeCard;
use super::types_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PolTypesPanel() -> impl IntoView {
  let cards = (0..POLARIZATION_TYPES.len())
    .map(|index| view! { <PolTypeCard index=index /> })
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
      <div class="md-pol-type-grid">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pol-types-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
