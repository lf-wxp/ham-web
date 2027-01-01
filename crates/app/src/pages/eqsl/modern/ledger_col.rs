//! 账本的一栏：栏标题 + 条数（两位）+ 编号条目列表。
//!
//! A 栏是 LoTW 的边界（5 条），B 栏是说明要点（3 条）；两栏各自成组，编号接着上一栏往
//! 下数，只表示阅读顺序。

use leptos::prelude::*;

use super::ledger_item::EqslLedgerItem;
use crate::i18n::t;

#[component]
pub(super) fn EqslLedgerCol(
  /// 栏标题的词条键（`A · …` / `B · …`）。
  title_key: &'static str,
  /// 本栏原文（`LOTW_UPLOAD_NOTES` 或 `EQSL_NOTES`）。
  items: &'static [&'static str],
  /// 本栏首条的阅读序号（0 起：`no = start + offset + 1`）。
  start: usize,
) -> impl IntoView {
  let count = items.len();
  let rows = (0..count)
    .map(|offset| view! { <EqslLedgerItem no=start + offset + 1 text=items[offset] /> })
    .collect_view();

  view! {
    <div class="md-eqsl-ledger-col">
      <div class="md-eqsl-ledger-title">
        <span class="md-label">{move || t(title_key)}</span>
        <b class="md-eqsl-ledger-count md-mono">{format!("{count:02}")}</b>
      </div>
      {rows}
    </div>
  }
}
