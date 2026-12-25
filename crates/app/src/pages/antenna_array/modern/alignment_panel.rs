//! 03 设计要点面板：说明 + 四张校准卡（间距门 / 四路馈电 / 移相链 / 倍增梯）+ 脚注。

use ham_web_core::antenna_array::ARRAY_TIPS;
use leptos::prelude::*;

use super::alignment_meta_text;
use super::tip_card::TipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AlignmentPanel() -> impl IntoView {
  let cards = (0..ARRAY_TIPS.len())
    .map(|index| view! { <TipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-aa-alignment"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-aa-alignment-title"
      aria_labelledby="md-aa-alignment-title"
      id="md-aa-alignment"
      title=TextValue::i18n("knowledge.aa-alignment-title")
      meta=TextValue::from(Signal::derive(alignment_meta_text))
    >
      <p class="md-aa-intro">{move || t("knowledge.aa-alignment-intro")}</p>
      <div class="md-aa-tips">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.aa-alignment-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
