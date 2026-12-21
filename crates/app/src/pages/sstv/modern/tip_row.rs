//! 接收条的一行：序号 + 操作域标签 + 条文原文 + 关键词 chip。
//!
//! 操作域与关键词都从条文原文摘出，只用于扫读；接收条是只读的，没有勾选框，
//! 也不保存状态。

use ham_web_core::sstv::SSTV_TIPS;
use leptos::prelude::*;

use super::{TIP_META, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TipRow(index: usize) -> impl IntoView {
  let text = SSTV_TIPS[index];
  let meta = &TIP_META[index];
  let no = ordinal(index);

  view! {
    <article class="md-sv-tip" data-domain=meta.domain>
      <span class="md-sv-tip-no md-mono" aria-hidden="true">
        {no}
      </span>
      <span class="md-sv-tip-tag">{move || t(meta.label_key)}</span>
      <p class="md-sv-tip-text">{move || kt_tracked(text)}</p>
      <span class="md-sv-tip-key md-mono">{move || t(meta.key_key)}</span>
    </article>
  }
}
