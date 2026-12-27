//! 04 故障台的一张卡：编号 / 表现摘词 + 症状词 + 原文整句。

use ham_web_core::connectors::{FAULT_META, FAULTS};
use leptos::prelude::*;

use super::labels::{fault_read_key, fault_word_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CnFaultCard(index: usize) -> impl IntoView {
  let Some(meta) = FAULT_META.get(index) else {
    return ().into_any();
  };
  let Some(&text) = FAULTS.get(index) else {
    return ().into_any();
  };
  let key = meta.key;

  view! {
    <article class="md-cn-fault" data-tone=meta.tone>
      <div class="md-cn-fault-top">
        <span class="md-cn-fault-no md-mono">{meta.no}</span>
        <span class="md-cn-fault-read">{move || t(fault_read_key(key))}</span>
      </div>
      <h3>{move || t(fault_word_key(key))}</h3>
      <p>{move || kt_tracked(text)}</p>
    </article>
  }
  .into_any()
}
