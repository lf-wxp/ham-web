//! 一条操作纪律：序号 + 操作域（中文 + 英文小标）+ 原文 + 右侧关键词。
//!
//! 原文取自 `PACKET_TIPS[index]`（经知识库词典）；操作域、英文小标、关键词、域标识与
//! 强调色来自 `PACKET_TIP_META[index]`。序号装饰（`aria-hidden`）。

use ham_web_core::packet::{PACKET_TIP_META, PACKET_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn TipRow(index: usize) -> impl IntoView {
  let meta = PACKET_TIP_META[index];
  let no = format_ordinal(index);
  let tone = meta.tone.map_or("", |tone| tone.as_str());

  view! {
    <li class="md-pkt-tip" data-domain=meta.id data-tone=tone>
      <span class="md-pkt-tip-no md-mono" aria-hidden="true">{no}</span>
      <span class="md-pkt-tip-domain">
        {translated(meta.domain)}
        <i class="md-mono">{meta.en}</i>
      </span>
      <span class="md-pkt-tip-text">{translated(PACKET_TIPS[index])}</span>
      <span class="md-pkt-tip-key md-mono">{translated(meta.key)}</span>
    </li>
  }
}
