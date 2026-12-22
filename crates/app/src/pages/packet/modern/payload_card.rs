//! 一张应用载荷卡（APRS / Packet BBS / Winlink）：`PAYLOAD 01` + 载荷标签 /
//! 形态小图 / 名称 / 原文。
//!
//! 名称与说明取自 `PACKET_APPS[index]`（经知识库词典）；身份色、形态图示与载荷标签
//! 来自 `PACKET_APP_META[index]`（呈现派生，图标只表示形态）。序号装饰（`aria-hidden`），
//! 名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::packet::{PACKET_APP_META, PACKET_APPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::payload_glyph::PayloadGlyph;
use super::translated;

#[component]
pub(super) fn PayloadCard(index: usize) -> impl IntoView {
  let (name, text) = PACKET_APPS[index];
  let meta = PACKET_APP_META[index];
  let no = format!("PAYLOAD {}", format_ordinal(index));
  let label_id = format!("md-pkt-app-{}", index + 1);
  let labelled_by = label_id.clone();
  let tag = translated(meta.tag);

  view! {
    <article
      class="md-pkt-app"
      data-tone=meta.tone.as_str()
      data-glyph=meta.glyph.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-pkt-app-head">
        <span class="md-pkt-app-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-pkt-app-tag">{tag}</span>
      </header>
      <div class="md-pkt-app-glyph-box">
        <PayloadGlyph glyph=meta.glyph />
      </div>
      <h3 class="md-pkt-app-name" id=label_id>{translated(name)}</h3>
      <p class="md-pkt-app-text">{translated(text)}</p>
    </article>
  }
}
