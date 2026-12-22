//! AX.25 帧带：7 格等宽字段带（F01–F07 / key / label / note）。
//!
//! 字段顺序与字段名来自 `PACKET_FRAME.fields`；等宽排版只作阅读节奏，不代表实际字节长度。
//! 整条带是 `role="img"` 并带完整读屏名，字段序号 `aria-hidden`。

use ham_web_core::packet::PACKET_FRAME;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{tape_aria_text, translated};
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn FrameBand() -> impl IntoView {
  let cells = PACKET_FRAME
    .fields
    .iter()
    .enumerate()
    .map(|(index, field)| {
      let no = format!("F{}", format_ordinal(index));
      let label = translated(field.label);
      let note = translated(field.note);
      let tone = field.tone.map_or("", |tone| tone.as_str());
      view! {
        <div
          class="md-pkt-frame-cell"
          data-flag=flag_attr(field.flag)
          data-tone=tone
        >
          <span class="md-pkt-frame-no md-mono" aria-hidden="true">{no}</span>
          <span class="md-pkt-frame-key md-mono">{field.key}</span>
          <span class="md-pkt-frame-label">{label}</span>
          <span class="md-pkt-frame-note">{note}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-pkt-frame-band" role="img" aria-label=tape_aria_text>
      {cells}
    </div>
  }
}
