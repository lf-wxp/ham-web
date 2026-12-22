//! 现代风 Packet Radio 分组无线电页：页头（帧预览）→ 协议栈 → 台站链 →
//! 速率台 → 应用载荷 → 操作纪律。

use leptos::prelude::*;

use super::discipline_panel::DisciplinePanel;
use super::head::PacketHead;
use super::payloads_panel::PayloadsPanel;
use super::protocol_panel::ProtocolPanel;
use super::rate_panel::RatePanel;
use super::station_panel::StationPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernPacketPage() -> impl IntoView {
  // 页头与协议栈在首屏可见；台站链、速率台、应用载荷与操作纪律各自排任务，
  // 按三语实测下限占位，避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-pkt-page">
        <PacketHead />
        <ProtocolPanel />
        <Deferred min_height="17rem">
          <StationPanel />
        </Deferred>
        <Deferred min_height="31rem">
          <RatePanel />
        </Deferred>
        <Deferred min_height="18rem">
          <PayloadsPanel />
        </Deferred>
        <Deferred min_height="19rem">
          <DisciplinePanel />
        </Deferred>
      </div>
    </div>
  }
}
