//! 01 台站五要素的一行：编号 + 术语（+ 英文小标 · 分组）+ 说明 + 2–3 枚摘词。
//!
//! 术语与说明逐字取自 `REPEATER_BUILD`（经 `kt_tracked` 挂词典）；编号 B1–B5、英文小标、
//! 分组与摘词来自 `REPEATER_BUILD_META`，只服务扫读，不表示施工顺序。

use ham_web_core::repeater_build::{REPEATER_BUILD, REPEATER_BUILD_META};
use leptos::prelude::*;

use super::labels::{domain_text, word_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn BuildRow(index: usize) -> impl IntoView {
  let meta = REPEATER_BUILD_META[index];
  let (term, text) = REPEATER_BUILD[index];
  let en = meta.en;
  let domain = meta.domain;
  let words = meta
    .words
    .iter()
    .map(|&word| view! { <span class="md-rpb-key">{move || word_text(word)}</span> })
    .collect_view();

  view! {
    <article
      class="md-rpb-row"
      id=format!("md-rpb-row-{}", meta.key)
      data-tone=meta.tone
      role="listitem"
    >
      <div class="md-rpb-row-no">
        <b class="md-mono">{meta.no}</b>
        <i class="md-rpb-row-rule" aria-hidden="true"></i>
      </div>
      <div class="md-rpb-row-name">
        <h3 class="md-rpb-row-term">{move || kt_tracked(term)}</h3>
        <i class="md-mono">{move || format!("{en} · {}", domain_text(domain))}</i>
      </div>
      <p class="md-rpb-row-text">{move || kt_tracked(text)}</p>
      <div class="md-rpb-keys">{words}</div>
    </article>
  }
}
