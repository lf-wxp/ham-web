//! 一条功率概念行：编号 / 英文小标 / 术语 / 原文 / 读数 chip；QRP 精神行为通栏 creed。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、英文小标、读数与是否 creed 来自
//! `QRP_CONCEPT_META`。行不是链接：没有 hover 位移或指针。

use ham_web_core::qrp::{QRP_CONCEPT_META, QRP_CONCEPTS};
use leptos::prelude::*;

use super::labels::read_label_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn QrpConceptRow(index: usize) -> impl IntoView {
  let meta = QRP_CONCEPT_META[index];
  let (name, text) = QRP_CONCEPTS[index];
  let key = meta.key;
  let no = meta.no;
  let en = meta.en;
  let creed = meta.creed;

  let reads = meta
    .read
    .iter()
    .map(|&(label, value)| {
      view! {
        <span>
          <i>{move || read_label_text(label)}</i>
          <b class="md-mono">{value}</b>
        </span>
      }
    })
    .collect_view();
  let read_node = if meta.read.is_empty() {
    view! { <div class="md-qrp-row-read" aria-hidden="true"></div> }.into_any()
  } else {
    view! { <div class="md-qrp-row-read">{reads}</div> }.into_any()
  };

  view! {
    <article class="md-qrp-row" data-key=key data-creed=creed.then_some("1")>
      <div class="md-qrp-row-term">
        <span class="md-qrp-row-no md-mono">{no}</span>
        <span class="md-qrp-row-en md-mono">{en}</span>
        <h4>{move || kt_tracked(name)}</h4>
      </div>
      <p class="md-qrp-row-text">{move || kt_tracked(text)}</p>
      {read_node}
    </article>
  }
}
