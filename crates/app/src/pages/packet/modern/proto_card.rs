//! 一张协议卡（01 Packet / 02 AX.25）：序号 + 角色词 + 英文小标 / 名称 / 原文 /
//! 形态图示 / 读数。
//!
//! 名称与说明取自 `PACKET_CONCEPTS[card.concept]`（经知识库词典）；角色、英文小标、
//! 身份色、读数与图示来自 `PACKET_PROTOCOL[index]`（呈现派生）。序号装饰（`aria-hidden`），
//! 名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::packet::{PACKET_CONCEPTS, PACKET_PROTOCOL};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::proto_glyph::ProtoGlyph;
use super::translated;

#[component]
pub(super) fn ProtoCard(index: usize) -> impl IntoView {
  let card = PACKET_PROTOCOL[index];
  let (name, text) = PACKET_CONCEPTS[card.concept];
  let no = format_ordinal(index);
  let label_id = format!("md-pkt-proto-{}", index + 1);
  let labelled_by = label_id.clone();
  let role = translated(card.role);
  let readout = translated(card.readout);

  view! {
    <article
      class="md-pkt-proto-card"
      data-tone=card.tone.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-pkt-proto-head">
        <span class="md-pkt-proto-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-pkt-proto-role">{role}</span>
        <span class="md-pkt-proto-en md-mono">{card.en}</span>
      </header>
      <h3 class="md-pkt-proto-name" id=label_id>{translated(name)}</h3>
      <p class="md-pkt-proto-text">{translated(text)}</p>
      <div class="md-pkt-proto-glyph-box">
        <ProtoGlyph glyph=card.glyph />
      </div>
      <span class="md-pkt-proto-readout md-mono">{readout}</span>
    </article>
  }
}
