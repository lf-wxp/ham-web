//! 03A 选型六问的一张卡：编号 / 键 / 判据 chips / 原文整句。

use ham_web_core::connectors::{SELECTION_META, SELECTION_TIPS};
use leptos::prelude::*;

use super::labels::{select_chips, select_word_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CnSelectCard(index: usize) -> impl IntoView {
  let Some(meta) = SELECTION_META.get(index) else {
    return ().into_any();
  };
  let Some(&text) = SELECTION_TIPS.get(index) else {
    return ().into_any();
  };
  let key = meta.key;
  let chips = select_chips(key)
    .iter()
    .map(|&chip| view! { <span>{move || t(chip)}</span> })
    .collect_view();

  view! {
    <article class="md-cn-select" data-tone=meta.tone>
      <div class="md-cn-select-top">
        <span class="md-cn-select-no md-mono">{meta.no}</span>
        <span class="md-cn-select-key">{move || t(select_word_key(key))}</span>
      </div>
      <div class="md-cn-select-chips">{chips}</div>
      <p>{move || kt_tracked(text)}</p>
    </article>
  }
  .into_any()
}
