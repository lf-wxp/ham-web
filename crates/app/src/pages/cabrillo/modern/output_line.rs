//! 输出屏的一行：两位行号（`aria-hidden`，装饰）+ 等宽原文；`data-kind` 决定行类型着色
//! （file / meta / cat / score / qso / station），由 `core::cabrillo::line_kind` 判定。

use ham_web_core::cabrillo::line_kind;
use leptos::prelude::*;

use super::labels::{line_kind_attr, pad2};

#[component]
pub(super) fn CbOutputLine(index: usize, text: String) -> impl IntoView {
  let kind = line_kind_attr(line_kind(&text));
  view! {
    <div class="md-cb-line" data-kind=kind>
      <span class="md-cb-lno md-mono" aria-hidden="true">{pad2(index + 1)}</span>
      <code>{text}</code>
    </div>
  }
}
