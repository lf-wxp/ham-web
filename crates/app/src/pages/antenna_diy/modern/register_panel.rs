//! 01 工单册面板：说明 + 2 × 2 四张工单 + 读图注。
//!
//! 标题与口径走 `ModernPanel` 默认正文内距（四向 14px）；工单卡自带描边与内距。

use ham_web_core::antenna_diy::DIY_ANTENNAS;
use leptos::prelude::*;

use super::build_card::AdBuildCard;
use super::labels::register_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AdRegisterPanel() -> impl IntoView {
  let cards = (0..DIY_ANTENNAS.len())
    .map(|index| view! { <AdBuildCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ad-register"
      title_tag=PanelTitleTag::H2
      title_id="md-ad-register-title"
      aria_labelledby="md-ad-register-title"
      id="md-ad-register"
      title=TextValue::i18n("knowledge.ad-register-title")
      meta=TextValue::from(Signal::derive(register_meta_text))
    >
      <p class="md-ad-intro">{move || t("knowledge.ad-register-intro")}</p>
      <div class="md-ad-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.ad-register-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
