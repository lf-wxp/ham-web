//! 操作纸条的一行：冲孔纸带序号 + 操作域标签 + 条文原文 + 关键词 chip。

use ham_web_core::rtty::RTTY_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::TIP_META;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TipRow(index: usize) -> impl IntoView {
  let text = RTTY_TIPS[index];
  let meta = &TIP_META[index];
  let no = format_ordinal(index);

  view! {
    <article class="md-rt-tip" data-domain=meta.domain>
      <span class="md-rt-tip-no md-mono" aria-hidden="true">
        {no}
      </span>
      <span class="md-rt-tip-tag">{move || t(meta.label_key)}</span>
      <p class="md-rt-tip-text">{move || kt_tracked(text)}</p>
      <span class="md-rt-tip-key md-mono">{move || t(meta.key_key)}</span>
    </article>
  }
}
