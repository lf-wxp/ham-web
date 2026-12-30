//! 一张中继要点卡：编号 + 从原文摘出的短标签 + 原文整句。
//!
//! 短标签与色相来自 `OP_REPEATER_META`，`short` 经映射表走三语词条；
//! 整句经 `kt_tracked` 逐字走知识库词典，不补做法。

use ham_web_core::operating::{OP_REPEATER_META, REPEATER_TIPS};
use leptos::prelude::*;

use super::labels::repeater_short_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn OpRepeaterCard(index: usize) -> impl IntoView {
  let text = REPEATER_TIPS[index];
  let meta = OP_REPEATER_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let short_key = repeater_short_key(meta.short);

  view! {
    <li class="md-op-rpt-item" data-tone=tone>
      <div class="md-op-rpt-top">
        <span class="md-op-rpt-no md-mono" aria-hidden="true">
          {no}
        </span>
        <span class="md-op-rpt-tag md-mono">{move || t(short_key)}</span>
      </div>
      <p class="md-op-rpt-text">{move || kt_tracked(text)}</p>
    </li>
  }
}
