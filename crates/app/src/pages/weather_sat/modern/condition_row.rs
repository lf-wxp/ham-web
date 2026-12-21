//! 接收条件的一行：序号 + 操作域标签 / 关键词 chip + 条文原文。
//!
//! 操作域与关键词都从条文原文摘出，只用于扫读；接收条件不是待办，没有勾选框，
//! 也不保存状态。

use ham_web_core::weather_sat::WEATHER_TIPS;
use leptos::prelude::*;

use super::{TIP_META, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ConditionRow(index: usize) -> impl IntoView {
  let text = WEATHER_TIPS[index];
  let meta = &TIP_META[index];
  let domain = meta.domain;
  let label_key = meta.label_key;
  let keyword = meta.keyword;
  let no = ordinal(index);

  view! {
    <article class="md-ws-cond" data-domain=domain>
      <span class="md-ws-cond-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-ws-cond-body">
        <div class="md-ws-cond-top">
          <span class="md-ws-cond-tag">{move || t(label_key)}</span>
          <span class="md-ws-cond-key md-mono">{keyword}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
    </article>
  }
}
