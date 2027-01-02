//! 02 数字中继与网关 / DIGITAL & HOTSPOT：数字族链路 + 四张数字中继卡 + 读图注。
//!
//! 链路只表示「射频进、IP 出」的相对位置；卡片的协议徽标与「接入」chips 取自
//! `ham_web_core::repeater::{DIGITAL_GATEWAYS, DIGITAL_ACCESS}`，说明整句经
//! `kt_tracked` 走知识库词典。

use ham_web_core::repeater::DIGITAL_GATEWAYS;
use leptos::prelude::*;

use super::labels::net_meta_text;
use super::net_card::RptNetCard;
use super::net_chain::RptNetChain;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RptNetPanel() -> impl IntoView {
  let cards = (0..DIGITAL_GATEWAYS.len())
    .map(|index| view! { <RptNetCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id="rpt-net"
      class="md-rpt-net-panel"
      title_tag=PanelTitleTag::H2
      title_id="rpt-net-title"
      aria_labelledby="rpt-net-title"
      title=TextValue::i18n("knowledge.rpt-net-title")
      meta=TextValue::from(Signal::derive(net_meta_text))
    >
      <RptNetChain />
      <div class="md-rpt-net-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.rpt-net-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
