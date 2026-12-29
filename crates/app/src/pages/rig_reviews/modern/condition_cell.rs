//! 测试条件的一格：标签 + 条件值；「未收录」按原文标记用金色强调。

use ham_web_core::rig_reviews::condition_is_unlisted;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RvwConditionCell(label_key: &'static str, value: &'static str) -> impl IntoView {
  let empty = if condition_is_unlisted(value) {
    "1"
  } else {
    "0"
  };
  view! {
    <div class="md-rvw-cond-cell" role="listitem" data-empty=empty>
      <span class="md-rvw-label">{move || t(label_key)}</span>
      <p>{move || kt_tracked(value)}</p>
    </div>
  }
}
