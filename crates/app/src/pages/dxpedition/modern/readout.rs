//! 4 项读数：核心概念 `05 个` / 追台规程 `05 步` / 正文 `15 段文字` / 站内搜索 `10 条命中`。
//!
//! 四格共用一条 `--md-border` 分隔（Gap Decorations，`<720` 两行 2×2）；数值只来自 core
//! 的数组长度，不补示例数字或实时读数。

use leptos::prelude::*;

use super::labels::readout_cells;
use crate::i18n::t;

#[component]
pub(super) fn DxpReadout() -> impl IntoView {
  view! {
    <div
      class="md-dxp-readout"
      role="list"
      aria-label=move || t("knowledge.fl-readout-aria")
    >
      {move || {
        readout_cells()
          .into_iter()
          .map(|cell| {
            view! {
              <div class="md-dxp-readout-cell" role="listitem" data-tone=cell.tone>
                <span class="md-dxp-readout-value md-mono">
                  <b>{cell.value}</b>
                  <span>{cell.unit}</span>
                </span>
                <span class="md-dxp-readout-label">{cell.label}</span>
                <i class="md-dxp-readout-note">{cell.note}</i>
              </div>
            }
          })
          .collect_view()
      }}
    </div>
  }
}
