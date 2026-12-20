//! 模拟中继联网（语音网关）面板：4 跳链路 + 3 列网关卡 + 脚注；面板左轨 2px 模拟橙。

use ham_web_core::dv_network::ANALOG_LINKS;
use leptos::prelude::*;

use super::ANALOG_CHAIN;
use super::chain::Chain;
use super::gw_card::GwCard;
use super::gw_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GwPanel() -> impl IntoView {
  let cards = (0..ANALOG_LINKS.len())
    .map(|index| view! { <GwCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dvn-gw-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.analog-radio-linking")
      meta=TextValue::from(Signal::derive(gw_meta_text))
    >
      <Chain meta=&ANALOG_CHAIN />
      <div class="md-dvn-gw-grid">{cards}</div>
      <PanelFoot>{move || t("knowledge.dvn-gw-foot")}</PanelFoot>
    </ModernPanel>
  }
}
