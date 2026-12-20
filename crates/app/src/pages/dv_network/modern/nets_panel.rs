//! 数字语音网络面板：4 跳链路 + 2×2 网络卡 + 脚注；面板左轨 2px 数字蓝。

use ham_web_core::dv_network::DV_NETWORKS;
use leptos::prelude::*;

use super::DIGITAL_CHAIN;
use super::chain::Chain;
use super::net_card::NetCard;
use super::nets_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn NetsPanel() -> impl IntoView {
  let cards = (0..DV_NETWORKS.len())
    .map(|index| view! { <NetCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dvn-nets-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dvn-nets-panel")
      meta=TextValue::from(Signal::derive(nets_meta_text))
    >
      <Chain meta=&DIGITAL_CHAIN />
      <div class="md-dvn-net-grid">{cards}</div>
      <PanelFoot>{move || t("knowledge.dvn-nets-foot")}</PanelFoot>
    </ModernPanel>
  }
}
