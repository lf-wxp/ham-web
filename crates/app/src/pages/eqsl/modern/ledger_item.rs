//! 账本里的一条说明：两位编号 + 原文（经 `kt_tracked` 走知识库词典）。
//!
//! 序号是连续的阅读序号，只表示原文顺序，不是 core 原文自带的编号。

use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn EqslLedgerItem(
  /// 阅读序号（从 1 起，A 栏 01–05、B 栏接着 06–08）。
  no: usize,
  /// 原文（`LOTW_UPLOAD_NOTES` / `EQSL_NOTES` 中的一条）。
  text: &'static str,
) -> impl IntoView {
  view! {
    <div class="md-eqsl-ledger-item">
      <span class="md-eqsl-ledger-no md-mono">{format!("{no:02}")}</span>
      <p>{move || kt_tracked(text)}</p>
    </div>
  }
}
