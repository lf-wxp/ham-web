//! 覆盖盘的一枚文件槽：状态 LED + 型号短名 +「实测 / 未收录」。

use leptos::prelude::*;

use super::labels::slot_text;

#[component]
pub(super) fn RvwCoverageSlot(model: &'static str, measured: bool) -> impl IntoView {
  view! {
    <span class="md-rvw-slot" data-on=if measured { "1" } else { "0" } role="listitem">
      <i aria-hidden="true"></i>
      <b class="md-mono">{model}</b>
      <em>{move || slot_text(measured)}</em>
    </span>
  }
}
