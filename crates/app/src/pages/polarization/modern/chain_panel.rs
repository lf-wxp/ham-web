//! 03 判断四问面板：四张检查卡（问题 / 判据 / 读到 / 短说明）+ 脚注。

use ham_web_core::polarization::POLARIZATION_TIPS;
use leptos::prelude::*;

use super::chain_meta_text;
use super::step_card::PolStepCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PolChainPanel() -> impl IntoView {
  let steps = (0..POLARIZATION_TIPS.len())
    .map(|index| view! { <PolStepCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pol-chain-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pol-chain-title"
      aria_labelledby="md-pol-chain-title"
      id="md-pol-chain"
      title=TextValue::i18n("knowledge.pol-chain-title")
      meta=TextValue::from(Signal::derive(chain_meta_text))
    >
      <ol class="md-pol-chain">{steps}</ol>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pol-chain-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
