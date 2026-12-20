//! 在线收听三列的一格：字段标签 + 取值；原文未给出的字段渲染 — 并附提示文字。

use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn WebField(label_key: &'static str, value: &'static str) -> impl IntoView {
  let body = if value.is_empty() {
    view! {
      <span
        class="md-sdr-web-value md-sdr-web-value--empty"
        title=move || t("knowledge.sdr-web-empty")
      >
        "—"
      </span>
    }
    .into_any()
  } else {
    view! {
      <span class="md-sdr-web-value">{move || kt_tracked(value)}</span>
    }
    .into_any()
  };

  view! {
    <div class="md-sdr-web-field">
      <span class="md-sdr-web-label">{move || t(label_key)}</span>
      {body}
    </div>
  }
}
