//! 页头右栏帧预览：标题 + `AX.25 · 7 FIELD` + 7 格帧带 + 注脚。
//!
//! 帧字段与正文帧带共用 `PACKET_FRAME.fields`；整条带是 `role="img"` 并带完整读屏名，
//! 内部字段格是阅读顺序。`<720` 整块收起（正文帧带已完整表达同一件事）。

use ham_web_core::packet::PACKET_FRAME;
use leptos::prelude::*;

use super::{preview_meta_text, tape_aria_text, translated};
use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn FramePreview() -> impl IntoView {
  let cells = PACKET_FRAME
    .fields
    .iter()
    .map(|field| {
      let label = translated(field.label);
      let tone = field.tone.map_or("", |tone| tone.as_str());
      view! {
        <span
          class="md-pkt-tape-cell"
          data-flag=flag_attr(field.flag)
          data-tone=tone
        >
          <b class="md-mono">{field.key}</b>
          <i>{label}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-pkt-tape-mini">
      <div class="md-pkt-tape-mini-head">
        <span>{move || t("knowledge.pkt-preview-title")}</span>
        <span class="md-mono">{move || preview_meta_text()}</span>
      </div>
      <div class="md-pkt-tape" role="img" aria-label=tape_aria_text>
        {cells}
      </div>
      <p class="md-pkt-tape-mini-note md-mono">{move || t("knowledge.pkt-preview-note")}</p>
    </div>
  }
}
