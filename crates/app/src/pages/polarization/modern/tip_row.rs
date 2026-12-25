//! 02 极化匹配的一行要点：编号 + 标签 + 原文 + 右对齐读法键。
//!
//! 原文经 `kt_tracked` 走知识库词典；标签与读法键只摘正文里的词与数字。

use ham_web_core::polarization::POLARIZATION_TIPS;
use leptos::prelude::*;

use super::{TIP_KEY, TIP_TAG, TIP_TONES};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PolTipRow(index: usize) -> impl IntoView {
  let Some(&text) = POLARIZATION_TIPS.get(index) else {
    return ().into_any();
  };
  let Some(&tag_key) = TIP_TAG.get(index) else {
    return ().into_any();
  };
  let Some(&key_key) = TIP_KEY.get(index) else {
    return ().into_any();
  };
  let Some(&tone) = TIP_TONES.get(index) else {
    return ().into_any();
  };
  let no = format!("{:02}", index + 1);

  view! {
    <li class="md-pol-tip" data-tone=tone>
      <span class="md-pol-tip-no md-mono">{no}</span>
      <div class="md-pol-tip-main">
        <div class="md-pol-tip-top">
          <span class="md-pol-tip-tag">{move || t(tag_key)}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
      <span class="md-pol-tip-key md-mono">{move || t(key_key)}</span>
    </li>
  }
  .into_any()
}
