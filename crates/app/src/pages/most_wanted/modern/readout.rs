//! 4 项读数：内置实体 `20` / 稀有档 `03` / 实时上限 `30` / 概念与策略 `08`。
//!
//! 四格共用一条 `--md-border` 分隔（Gap Decorations，`<720` 两行 2×2）；数值全部由
//! `ham_web_core::most_wanted` 的集合长度与服务器上限常量派生。

use leptos::prelude::*;

use super::labels::readout_cells;
use crate::i18n::t;

#[component]
pub(super) fn RareReadout() -> impl IntoView {
  view! {
    <div
      class="md-rare-readout"
      role="list"
      aria-label=move || t("knowledge.fl-readout-aria")
    >
      {move || {
        readout_cells()
          .into_iter()
          .map(|cell| {
            view! {
              <div class="md-rare-readout-cell" role="listitem" data-tone=cell.tone>
                <span class="md-rare-readout-value md-mono">
                  <b>{cell.value}</b>
                  <span>{cell.unit}</span>
                </span>
                <span class="md-rare-readout-label">{cell.label}</span>
                <i class="md-rare-readout-note">{cell.note}</i>
              </div>
            }
          })
          .collect_view()
      }}
    </div>
  }
}
