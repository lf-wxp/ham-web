//! 页头右栏：样例报头条（装饰，`aria-hidden`）与「样例报头 · 正文 7 组」注。
//!
//! 可读样板在 02 NTS 报文结构里；这里只帮助首屏扫读，不承载唯一信息。

use leptos::prelude::*;

use super::labels::{head_sample_note_text, sample_header_text};

#[component]
pub(super) fn RgHeadSide() -> impl IntoView {
  let header = sample_header_text();
  view! {
    <span class="md-rg-head-sample md-mono" aria-hidden="true">
      {header}
    </span>
    <p class="md-rg-head-sample-note">{move || head_sample_note_text()}</p>
  }
}
