//! 工位全图里的一条分组带：组号 / 组名 / 数量 + 组内格子。
//! 分组与格子按主键键控，筛选只改 `hidden`。

use leptos::prelude::*;

use super::super::tool_groups::{ToolGroup, key_of, order_of};
use super::super::tools_page::tier_of;
use super::filter::{ToolFilter, group_visible, row_visible};
use super::map_cell::MapCell;
use crate::i18n::t;

#[component]
pub(super) fn MapGroup(
  group: ToolGroup,
  group_index: usize,
  filter: ToolFilter,
  active: Signal<&'static str>,
  on_pick: Callback<&'static str>,
) -> impl IntoView {
  let visible = group_visible(filter, group.id);
  let tool_ids: Vec<&'static str> = group.tools.to_vec();
  view! {
    <div class="md-tools-mapgroup" hidden=move || !visible.get()>
      <div class="md-tools-mapgroup-head">
        <span class="md-tools-mapgroup-no">{format!("{group_index:02}")}</span>
        <b class="md-tools-mapgroup-name">{move || t(group.name)}</b>
        <span class="md-tools-mapgroup-count">{group.tools.len()}</span>
      </div>
      <div class="md-tools-mapgrid">
        <For
          each={move || tool_ids.clone()}
          key={|id| *id}
          children={move |id| {
            let visible = row_visible(filter, group.id, id);
            let index = order_of(id).unwrap_or(1);
            let title_key = key_of(id);
            let tier = tier_of(id).unwrap_or(super::super::tools_page::ToolTier::A);
            view! {
              <MapCell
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
