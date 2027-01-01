//! 一个调制分组：A 声卡调制 / B 硬件 TNC / C 本地接入 + 组内调制行。
//!
//! 分组只按 `WINLINK_MODE_META` 的 `group` 列归组，组内保持源顺序；条数由
//! `winlink_group_mode_count` 派生。

use ham_web_core::winlink::{WINLINK_MODE_GROUP_META, WINLINK_MODE_META};
use leptos::prelude::*;

use super::labels::{mode_group_label, mode_group_note};
use super::mode_row::WinlinkModeRow;

#[component]
pub(super) fn WinlinkModeGroup(index: usize) -> impl IntoView {
  let meta = WINLINK_MODE_GROUP_META[index];
  let key = meta.key;
  let rows = WINLINK_MODE_META
    .iter()
    .enumerate()
    .filter(|(_, row)| row.group == key)
    .map(|(row_index, _)| view! { <WinlinkModeRow index=row_index /> })
    .collect_view();

  view! {
    <div class="md-wlk-mode-group" data-group=key>
      <div class="md-wlk-mode-group-head">
        <span class="md-wlk-mode-group-label">{move || mode_group_label(key)}</span>
        <span class="md-wlk-mode-group-note md-mono">{move || mode_group_note(key)}</span>
      </div>
      <div class="md-wlk-mode-list">{rows}</div>
    </div>
  }
}
