//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 330px 帧预览。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，帧预览进右栏，
//! 范围说明作子节点；视觉取值由 `61-packet.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::packet::{PACKET_APPS, PACKET_CONCEPTS, PACKET_TIPS};
use leptos::prelude::*;

use super::app_count_text;
use super::concept_count_text;
use super::frame_preview::FramePreview;
use super::tip_count_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PacketHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(PACKET_CONCEPTS.len())),
    Signal::derive(|| app_count_text(PACKET_APPS.len())),
    Signal::derive(|| tip_count_text(PACKET_TIPS.len())),
  ];
  let side = ViewFn::from(|| view! { <FramePreview /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-pkt-count md-mono",
        side: "md-pkt-head-side",
      }
      kicker=TextValue::i18n("knowledge.pkt-kicker")
      title=Signal::derive(move || t("shell.packet-radio"))
      subtitle=Signal::derive(move || t("knowledge.ax-25-tnc-winlink"))
      suffix=InstrumentSuffix {
        class: "md-pkt-title-en",
        text: Signal::derive(move || t("knowledge.pkt-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-pkt-scope">{move || t("knowledge.pkt-scope")}</p>
    </ModernInstrumentHead>
  }
}
