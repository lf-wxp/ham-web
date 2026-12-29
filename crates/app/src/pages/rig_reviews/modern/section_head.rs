//! 档案内部的小节头：编号 + 标题 + 右侧英文微标（CONDITIONS FIRST / SAME SOURCE / …）。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn RvwSecHead(
  no: &'static str,
  title_key: &'static str,
  #[prop(optional)] tag_key: Option<&'static str>,
  tone: &'static str,
) -> impl IntoView {
  view! {
    <div class="md-rvw-sec-head" data-tone=tone>
      <span class="md-rvw-sec-no md-mono" aria-hidden="true">
        {no}
      </span>
      <h4 class="md-rvw-sec-title">{move || t(title_key)}</h4>
      {tag_key
        .map(|key| {
          view! { <span class="md-rvw-sec-tag md-mono">{move || t(key)}</span> }
        })}
    </div>
  }
}
