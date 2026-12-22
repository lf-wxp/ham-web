//! AX.25 帧卡（03）：名称 + 角色 + 英文小标 + `7 FIELD` + 7 格帧带 + 原文 + 注脚。
//!
//! 名称与说明取自 `PACKET_CONCEPTS[PACKET_FRAME.concept]`；字段格来自
//! `PACKET_FRAME.fields`，等宽只作排版，不代表实际字节长度。

use ham_web_core::packet::{PACKET_CONCEPTS, PACKET_FRAME};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::field_count_text;
use super::frame_band::FrameBand;
use super::translated;
use crate::i18n::t;

#[component]
pub(super) fn FrameCard() -> impl IntoView {
  let (name, text) = PACKET_CONCEPTS[PACKET_FRAME.concept];
  let no = format_ordinal(PACKET_FRAME.concept);
  let label_id = "md-pkt-frame-name";

  view! {
    <article class="md-pkt-frame" aria-labelledby=label_id>
      <header class="md-pkt-frame-head">
        <span class="md-pkt-frame-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-pkt-frame-name" id=label_id>{translated(name)}</h3>
        <span class="md-pkt-frame-role">{translated(PACKET_FRAME.role)}</span>
        <span class="md-pkt-frame-en md-mono">{PACKET_FRAME.en}</span>
        <span class="md-pkt-frame-tag md-mono">{move || field_count_text()}</span>
      </header>
      <FrameBand />
      <p class="md-pkt-frame-text">{translated(text)}</p>
      <div class="md-pkt-frame-foot md-mono">{move || t("knowledge.pkt-frame-foot")}</div>
    </article>
  }
}
