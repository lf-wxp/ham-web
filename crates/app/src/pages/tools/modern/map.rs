//! 工位全图（`BENCH MAP`）：5 条分组带 × 66 格、命中数、清空过滤与窄屏折叠按钮。
//!
//! 桌面恒展开；≤900 默认折叠，按钮展开 / 收起同一份 66 格。点格会选中该工位并滚回台面。

use leptos::prelude::*;

use super::super::tool_groups::{TOOL_GROUPS, ToolGroup};
use super::super::tools_page::TOOL_NAV;
use super::map_group::MapGroup;
use super::state::ToolsDeckState;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::ModernPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn ToolMap(state: ToolsDeckState) -> impl IntoView {
  let total = TOOL_NAV.len();
  let group_count = TOOL_GROUPS.len();
  let total_s = total.to_string();
  let group_count_s = group_count.to_string();
  let groups: Vec<(usize, ToolGroup)> = TOOL_GROUPS.iter().copied().enumerate().collect();
  let on_pick = Callback::new(move |id: &'static str| {
    state.active.set(id);
    if let Some(bench) = crate::util::document().get_element_by_id("tools-bench") {
      crate::util::scroll_to_element(&bench);
    }
  });

  view! {
    <div
      class="md-tools-map"
      data-open=move || state.map_open.get().to_string()
    >
      <ModernPanel
        title=TextValue::i18n("tools.deck-map-title")
        meta=Signal::derive(move || {
          tf(
            "tools.deck-map-meta",
            &[
              &tp("tools.deck-n-stations", total, &[&total_s]),
              &tp("common.group-count", group_count, &[&group_count_s]),
            ],
          )
        })
      >
        <button
          type="button"
          class="md-tools-map-toggle"
          aria-expanded=move || state.map_open.get().to_string()
          aria-controls="tools-map-groups"
          on:click=move |_| state.map_open.update(|open| *open = !*open)
        >
          {move || {
            if state.map_open.get() {
              tf("tools.deck-map-toggle-close", &[&total.to_string()])
            } else {
              tf("tools.deck-map-toggle-open", &[&total.to_string()])
            }
          }}
        </button>

        <div id="tools-map-groups" class="md-tools-map-content">
          <div class="md-tools-map-groups">
            <For
              each={move || groups.clone()}
              key={|(_, group)| group.id}
              children={move |(index, group)| {
                view! {
                  <MapGroup
                    group=group
                    group_index=index + 1
                    filter=state.filter
                    active=Signal::from(state.active)
                    on_pick=on_pick
                  />
                }
              }}
            />
          </div>

          <p class="md-tools-empty" role="status" hidden={move || state.filter.hit.get() > 0}>
            {move || t("tools.deck-map-empty")}
          </p>

          <div class="md-tools-map-foot">
            <span class="md-tools-map-hit">
              {move || {
                tf("tools.deck-map-hit", &[&state.filter.hit.get().to_string(), &total.to_string()])
              }}
            </span>
            <button
              type="button"
              class="md-tools-clear"
              on:click=move |_| state.filter.clear()
            >
              {move || t("tools.deck-clear")}
            </button>
            <span class="md-tools-map-note">{move || t("tools.deck-map-note")}</span>
          </div>
        </div>
      </ModernPanel>
    </div>
  }
}
