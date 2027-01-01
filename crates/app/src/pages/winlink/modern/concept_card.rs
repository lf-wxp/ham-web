//! 一张概念卡（C1–C4）：编号 / 角色 / 英文小标 / 术语 / 原文 + 读数或摘词。
//!
//! 术语与原文经 `kt_tracked` 走知识库词典；编号、角色、英文小标、色相与摘词来自
//! `WINLINK_CONCEPT_META`。C1 用三个读数牌（介质 / 出口 / 去向），其余用摘词标签。

use ham_web_core::winlink::{WINLINK_CONCEPT_META, WINLINK_CONCEPTS};
use leptos::prelude::*;

use super::keys::WinlinkKeyChips;
use super::labels::{concept_role_text, keys_aria_text, read_label_text, read_value_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn WinlinkConceptCard(index: usize) -> impl IntoView {
  let meta = WINLINK_CONCEPT_META[index];
  let (term, text) = WINLINK_CONCEPTS[index];
  let key = meta.key;
  let no = meta.no;
  let en = meta.en;
  let role = meta.role;
  let tone = meta.tone;
  let lead = meta.lead;

  let reads = (!meta.reads.is_empty()).then(|| {
    let items = meta
      .reads
      .iter()
      .map(|&(label, value)| {
        view! {
          <span class="md-wlk-read" role="listitem">
            <i>{move || read_label_text(label)}</i>
            <b class="md-mono">{move || read_value_text(value)}</b>
          </span>
        }
      })
      .collect_view();
    view! {
      <div
        class="md-wlk-reads"
        role="list"
        aria-label=Signal::derive(move || t("knowledge.wlk-reads-aria"))
      >
        {items}
      </div>
    }
  });

  let keys = (!meta.keys.is_empty()).then(|| {
    view! {
      <WinlinkKeyChips
        keys=meta.keys
        kind="concept"
        aria_label=Signal::derive(move || keys_aria_text(&kt_tracked(term)))
      />
    }
  });

  view! {
    <article
      class="md-wlk-concept"
      data-key=key
      data-tone=tone
      data-lead=lead.then_some("1")
    >
      <header class="md-wlk-concept-head">
        <span class="md-wlk-concept-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-wlk-concept-role">{move || concept_role_text(role)}</span>
        <span class="md-wlk-concept-en md-mono">{en}</span>
      </header>
      <h4>{move || kt_tracked(term)}</h4>
      <p class="md-wlk-concept-text">{move || kt_tracked(text)}</p>
      {reads}
      {keys}
    </article>
  }
}
