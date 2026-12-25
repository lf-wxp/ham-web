//! 协议栈面板：Packet / AX.25 两张协议卡 + 全宽 AX.25 帧卡 + 脚注。

use ham_web_core::packet::PACKET_PROTOCOL;
use leptos::prelude::*;

use super::frame_card::FrameCard;
use super::proto_card::ProtoCard;
use super::protocol_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ProtocolPanel() -> impl IntoView {
  let cards = (0..PACKET_PROTOCOL.len())
    .map(|index| view! { <ProtoCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pkt-protocol"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.pkt-protocol-panel")
      meta=TextValue::from(Signal::derive(protocol_meta_text))
    >
      <div class="md-pkt-proto">{cards}</div>
      <FrameCard />
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pkt-protocol-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
