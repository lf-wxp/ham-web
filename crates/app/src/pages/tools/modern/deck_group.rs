//! 目录里的一个功能分组：吸顶组头（编号 / 名称 / 数量） + 组内工位行。
//! 行按主键键控，筛选只改 `hidden`，不重建行。

use leptos::prelude::*;

use super::super::tool_groups::{ToolGroup, key_of, order_of};
use super::super::tools_page::tier_of;
use super::deck_row::DeckRow;
use super::filter::{ToolFilter, group_visible, row_visible};
use crate::i18n::t;

#[component]
pub(super) fn DeckGroup(
  group: ToolGroup,
  /// 1 基分组编号（01–05）。
  group_index: usize,
  filter: ToolFilter,
  active: Signal<&'static str>,
  on_pick: Callback<&'static str>,
) -> impl IntoView {
  let visible = group_visible(filter, group.id);
  let tool_ids: Vec<&'static str> = group.tools.to_vec();
  view! {
    <div class="md-tools-group" hidden=move || !visible.get()>
      <div class="md-tools-group-head">
        <span class="md-tools-group-no" aria-hidden="true">{format!("{group_index:02}")}</span>
        <span class="md-tools-group-name">{move || t(group.name)}</span>
        <span class="md-tools-group-count">{group.tools.len()}</span>
      </div>
      <div class="md-tools-group-list">
        <For
          each={move || tool_ids.clone()}
          key={|id| *id}
          children={move |id| {
            let visible = row_visible(filter, group.id, id);
            let index = order_of(id).unwrap_or(1);
            let title_key = key_of(id);
            let tier = tier_of(id).unwrap_or(super::super::tools_page::ToolTier::A);
            view! {
              <DeckRow
                id=id
                index=index
                title_key=title_key
                tier=tier
                active=active
                visible=visible
                on_pick=on_pick
              />
            }
          }
        } />
      </div>
    </div>
  }
}
