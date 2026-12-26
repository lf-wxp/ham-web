//! 01 规划要素的一个分组：段号 / 组名 / 英文小标 / 短注 + 组内两条要素。
//!
//! 段色只由组头左侧 3px 色条承担（段号文字走前景色，避免亮色主题下小字对比不足）；
//! 组名、短注与列表无障碍名都随语言重算。

use ham_web_core::antenna_farm::{FARM_GROUPS, farm_group_indices};
use leptos::prelude::*;

use super::factor_item::AfFactorItem;
use super::labels::{group_aria_text, group_en_text, group_label_text, group_note_text};

#[component]
pub(super) fn AfGroupBlock(index: usize) -> impl IntoView {
  let group = &FARM_GROUPS[index];
  let indices = farm_group_indices(group.key);
  let count = indices.len();
  let items = indices
    .into_iter()
    .map(|factor| view! { <AfFactorItem index=factor /> })
    .collect_view();

  view! {
    <div class="md-af-group" data-tone=group.tone>
      <div class="md-af-group-head">
        <span class="md-af-group-no md-mono">{group.no}</span>
        <span class="md-af-group-name">{move || group_label_text(group.key)}</span>
        <span class="md-af-group-en md-mono">{move || group_en_text(group.key)}</span>
        <span class="md-af-group-meta">{move || group_note_text(group.key)}</span>
      </div>
      <ol
        class="md-af-items"
        aria-label=move || group_aria_text(&group_label_text(group.key), count)
      >
        {items}
      </ol>
    </div>
  }
}
