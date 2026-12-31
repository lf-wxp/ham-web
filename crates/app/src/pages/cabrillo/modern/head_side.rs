//! 页头右栏：样例 QSO 行（装饰，`aria-hidden`）与「样例 QSO 行 · 11 列 · 最后一位是发射机」注。
//!
//! 可读的 QSO 行在文件剖面里；这里只帮助首屏扫读，不承载唯一信息。

use ham_web_core::cabrillo::sample_qso_line;
use leptos::prelude::*;

use super::labels::head_sample_note_text;

#[component]
pub(super) fn CbHeadSide() -> impl IntoView {
  view! {
    <span class="md-cb-head-sample md-mono" aria-hidden="true">
      {sample_qso_line()}
    </span>
    <p class="md-cb-head-sample-note">{move || head_sample_note_text()}</p>
  }
}
