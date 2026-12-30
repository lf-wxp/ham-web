//! 日志张的一行：序号 01–07 + 字段名 + 记录内容。
//!
//! 字段名与记录内容经 `kt_tracked` 走知识库词典；序号由行下标派生（01–07）。
//! 这是字段清单，不是录入表单：没有 input、占位值或示例行。

use ham_web_core::operating::LOG_FIELDS;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn OpLogRow(index: usize) -> impl IntoView {
  let (name, text) = LOG_FIELDS[index];
  let no = format!("{:02}", index + 1);

  view! {
    <li class="md-op-log-row">
      <span class="md-op-log-no md-mono" aria-hidden="true">
        {no}
      </span>
      <b class="md-op-log-name">{move || kt_tracked(name)}</b>
      <p class="md-op-log-text">{move || kt_tracked(text)}</p>
    </li>
  }
}
