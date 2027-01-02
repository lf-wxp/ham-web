//! 04 互联网语音网关 / VOIP GATEWAYS：导语 + 3 张网关卡 + 读图注。
//!
//! 与 02（中继台侧协议）分族：绿色左轨，卡片底部是「身份」chips；说明整句经
//! `kt_tracked` 走知识库词典。

use ham_web_core::repeater::INTERNET_GATEWAYS;
use leptos::prelude::*;

use super::labels::voip_meta_text;
use super::voip_card::RptVoipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RptVoipPanel() -> impl IntoView {
  let cards = (0..INTERNET_GATEWAYS.len())
    .map(|index| view! { <RptVoipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id="rpt-voip"
      class="md-rpt-voip-panel"
      title_tag=PanelTitleTag::H2
      title_id="rpt-voip-title"
      aria_labelledby="rpt-voip-title"
      title=TextValue::i18n("knowledge.rpt-voip-title")
      meta=TextValue::from(Signal::derive(voip_meta_text))
    >
      <p class="md-rpt-intro">{move || t("knowledge.rpt-voip-intro")}</p>
      <div class="md-rpt-gw-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.rpt-voip-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
