//! 05 设备要求台账的一行：编号 / 项目 / 英文名 + 要求 / 说明 + 摘录 chip。
//!
//! 项目、要求与说明取自 `EME_REQUIREMENTS[index]`（逐字）；编码、英文名、摘录与语义色
//! 取自 `EME_REQUIREMENT_META[index]`。摘录只摘原文里的词。

use ham_web_core::eme::{EME_REQUIREMENT_META, EME_REQUIREMENTS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn EmeRequirementRow(index: usize) -> impl IntoView {
  let (item, require, note) = EME_REQUIREMENTS[index];
  let meta = EME_REQUIREMENT_META[index];

  view! {
    <li class="md-eme-req" data-tone=meta.tone.as_str()>
      <div class="md-eme-req-id">
        <span class="md-eme-req-no md-mono">{meta.no}</span>
        <h3 class="md-eme-req-item">{translated(item)}</h3>
        <span class="md-eme-req-en md-mono">{meta.en}</span>
      </div>
      <div class="md-eme-req-main">
        <b>{translated(require)}</b>
        <p>{translated(note)}</p>
      </div>
      <span class="md-eme-req-tag">{translated(meta.tag)}</span>
    </li>
  }
}
