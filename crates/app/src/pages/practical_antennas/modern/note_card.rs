//! 02 原理注记的一张卡（N1–N4）：编号 / 术语 / 英文小标 / 侧标签 → 原文说明 → 读图区。
//!
//! 术语与说明逐字取自 `PRACTICAL_ANTENNAS_CONCEPTS`（经 `kt_tracked` 挂词典）；
//! 读图只摘原文数字，读图区 `margin-top:auto` 让同一行的卡片底边对齐。

use ham_web_core::practical_antennas::{PRACTICAL_ANTENNAS_CONCEPTS, PRACTICAL_NOTES};
use leptos::prelude::*;

use super::labels::{NOTE_EN_KEYS, NOTE_TAG_KEYS};
use super::note_key::PtNoteKey;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PtNoteCard(index: usize) -> impl IntoView {
  let Some(meta) = PRACTICAL_NOTES.get(index) else {
    return ().into_any();
  };
  let Some(&(term, text)) = PRACTICAL_ANTENNAS_CONCEPTS.get(index) else {
    return ().into_any();
  };
  let card_id = format!("md-pt-note-{}", meta.key);
  let label_id = format!("{card_id}-title");
  let heading_id = label_id.clone();
  let en_key = NOTE_EN_KEYS[index];
  let tag_key = NOTE_TAG_KEYS[index];

  view! {
    <article
      class="md-pt-note"
      id=card_id
      data-tone=meta.tone
      aria-labelledby=label_id
    >
      <header class="md-pt-note-head">
        <span class="md-pt-note-no md-mono">{meta.no}</span>
        <div class="md-pt-note-id">
          <h3 id=heading_id>{move || kt_tracked(term)}</h3>
          <span class="md-pt-note-en md-mono">{move || t(en_key)}</span>
        </div>
        <span class="md-pt-note-tag">{move || t(tag_key)}</span>
      </header>
      <p class="md-pt-note-text">{move || kt_tracked(text)}</p>
      <div class="md-pt-key">
        <PtNoteKey index=index />
      </div>
    </article>
  }
  .into_any()
}
