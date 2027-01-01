//! 一张可靠性卡（C5 ARQ / C6 FEC）：编号 / 角色 / 英文小标 / 术语 / 原文 + 示意图 + 摘词。
//!
//! 术语与原文经 `kt_tracked` 走知识库词典；图按 `meta.key` 在 ARQ 与 FEC 之间选择。

use ham_web_core::winlink::{WINLINK_CONCEPT_META, WINLINK_CONCEPTS};
use leptos::prelude::*;

use super::arq_diagram::WinlinkArqDiagram;
use super::fec_diagram::WinlinkFecDiagram;
use super::keys::WinlinkKeyChips;
use super::labels::{concept_role_text, keys_aria_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn WinlinkRelCard(index: usize) -> impl IntoView {
  let meta = WINLINK_CONCEPT_META[index];
  let (term, text) = WINLINK_CONCEPTS[index];
  let key = meta.key;
  let no = meta.no;
  let en = meta.en;
  let role = meta.role;
  let tone = meta.tone;

  let diagram = if key == "arq" {
    view! { <WinlinkArqDiagram /> }.into_any()
  } else {
    view! { <WinlinkFecDiagram /> }.into_any()
  };

  view! {
    <article class="md-wlk-rel-card" data-key=key data-tone=tone>
      <header class="md-wlk-rel-head">
        <span class="md-wlk-rel-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-wlk-rel-role">{move || concept_role_text(role)}</span>
        <span class="md-wlk-rel-en md-mono">{en}</span>
      </header>
      <h4>{move || kt_tracked(term)}</h4>
      <p class="md-wlk-rel-text">{move || kt_tracked(text)}</p>
      {diagram}
      <WinlinkKeyChips
        keys=meta.keys
        kind="concept"
        aria_label=Signal::derive(move || keys_aria_text(&kt_tracked(term)))
      />
    </article>
  }
}
