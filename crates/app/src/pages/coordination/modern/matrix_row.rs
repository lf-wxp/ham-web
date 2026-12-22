//! 区际矩阵的一行：行号 + 17px 等宽波段 + 一区读数 + 二区 / 三区读数。
//!
//! 三格读数来自 `IARU_BAND_DIFFS[index]`，表头文案来自 `IARU_HEADERS`（`data-label`
//! 在 <=480 的波段卡里作为行内标签显示）。显式写 `role` 让 `display: block / grid`
//! 的窄屏版式不丢表格语义。

use ham_web_core::coordination::{IARU_BAND_DIFFS, IARU_HEADERS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn MatrixRow(index: usize) -> impl IntoView {
  let (band, r1, r23) = IARU_BAND_DIFFS[index];
  let headers = IARU_HEADERS;
  let no = format!("{:02}", index + 1);

  view! {
    <tr role="row">
      <th scope="row" role="rowheader" data-label=translated(headers[0])>
        <span class="md-co-band-no md-mono">{no}</span>
        <span class="md-co-band md-mono">{band}</span>
      </th>
      <td role="cell" data-label=translated(headers[1])>
        <span class="md-co-region-text">{translated(r1)}</span>
      </td>
      <td role="cell" data-label=translated(headers[2])>
        <span class="md-co-region-text">{translated(r23)}</span>
      </td>
    </tr>
  }
}
