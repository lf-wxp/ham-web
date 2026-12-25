//! 02 五型图谱面板：说明 + 5 行「排布 / 原文 / 波束」对照 + 脚注。

use ham_web_core::antenna_array::ARRAY_TYPES;
use leptos::prelude::*;

use super::atlas_meta_text;
use super::type_row::TypeRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtlasPanel() -> impl IntoView {
  let rows = (0..ARRAY_TYPES.len())
    .map(|index| view! { <TypeRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-aa-atlas"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-aa-atlas-title"
      aria_labelledby="md-aa-atlas-title"
      id="md-aa-atlas"
      title=TextValue::i18n("knowledge.aa-atlas-title")
      meta=TextValue::from(Signal::derive(atlas_meta_text))
    >
      <p class="md-aa-intro">{move || t("knowledge.aa-atlas-intro")}</p>
      <div class="md-aa-types">{rows}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.aa-atlas-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
