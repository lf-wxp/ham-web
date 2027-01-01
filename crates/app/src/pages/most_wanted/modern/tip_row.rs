//! 一条追台策略：两位编号 + 原文整句（经 `kt_tracked` 挂知识库词典）。

use ham_web_core::most_wanted::WANTED_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn RareTipRow(index: usize) -> impl IntoView {
  let tip = WANTED_TIPS.get(index).copied().unwrap_or("");
  let no = format_ordinal(index);
  view! {
    <li class="md-rare-tip">
      <span class="md-rare-note-no md-mono" aria-hidden="true">{no}</span>
      <p>{move || kt_tracked(tip)}</p>
    </li>
  }
}
