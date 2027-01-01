//! 一张应急要点卡（T1–T4）：编号 / 短标签 / 英文小标 / 原文 + 摘词。
//!
//! 正文经 `kt_tracked` 走知识库词典；短标签与摘词经词条映射；第 1 条带金色主条
//! 洗底与 3px 左线（`data-lead="1"`），02–04 平行，不表示先后步骤。

use ham_web_core::winlink::{WINLINK_TIP_META, WINLINK_TIPS};
use leptos::prelude::*;

use super::keys::WinlinkKeyChips;
use super::labels::{keys_aria_text, tip_tag_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn WinlinkFieldNote(index: usize) -> impl IntoView {
  let meta = WINLINK_TIP_META[index];
  let text = WINLINK_TIPS[index];
  let key = meta.key;
  let no = meta.no;
  let tag = meta.tag;
  let en = meta.en;
  let tone = meta.tone;
  let lead = meta.lead;

  view! {
    <article class="md-wlk-note" data-key=key data-tone=tone data-lead=lead.then_some("1")>
      <header class="md-wlk-note-head">
        <span class="md-wlk-note-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-wlk-note-tag">{move || tip_tag_text(tag)}</span>
        <span class="md-wlk-note-en md-mono">{en}</span>
      </header>
      <p>{move || kt_tracked(text)}</p>
      <WinlinkKeyChips
        keys=meta.keys
        kind="note"
        aria_label=Signal::derive(move || keys_aria_text(&tip_tag_text(tag)))
      />
    </article>
  }
}
