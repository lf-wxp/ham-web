//! 速率台面板：07 速率导语 + 300 / 1200 / 9600 档位 + Bell 202 / G3RUH 两张调制卡 + 脚注。

use ham_web_core::packet::PACKET_MODEMS;
use leptos::prelude::*;

use super::modem_card::ModemCard;
use super::rate_ladder::RateLadder;
use super::rate_lead::RateLead;
use super::rate_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RatePanel() -> impl IntoView {
  let modems = (0..PACKET_MODEMS.len())
    .map(|index| view! { <ModemCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pkt-rate-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.pkt-rate-panel")
      meta=TextValue::from(Signal::derive(rate_meta_text))
    >
      <RateLead />
      <RateLadder />
      <p class="md-pkt-ladder-note md-mono">{move || t("knowledge.pkt-ladder-note")}</p>
      <div class="md-pkt-modems">{modems}</div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pkt-rate-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
