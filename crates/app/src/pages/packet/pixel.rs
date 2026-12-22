//! Packet Radio 分组无线电（像素风）：保留旧版「页头 + 核心概念 / 典型应用 / 操作要点三张列表卡」。
//!
//! 现代风按设计板 `pg_packet` 落成 S9「分组装配台」（`modern/`），两套视图共用
//! `ham_web_core::packet::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS}` 的静态常量。

use ham_web_core::packet::{PACKET_APPS, PACKET_CONCEPTS, PACKET_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelPacketPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.packet-radio")
      subtitle=move || t("knowledge.ax-25-tnc-winlink")
    >
      <ConceptsSection title="核心概念" items=PACKET_CONCEPTS />
      <ConceptsSection title="典型应用" items=PACKET_APPS />
      <BulletSection title="操作要点" items=PACKET_TIPS />
    </KnowledgePage>
  }
}
