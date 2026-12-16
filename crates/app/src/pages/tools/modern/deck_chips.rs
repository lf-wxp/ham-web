//! 目录的分组胶囊：「全部 66」+ 五组（带组内数量）。
//! 桌面目录与窄屏抽屉共用同一份筛选；点具体组时按 `select_group` 切到组内第 1 项。

use leptos::prelude::*;

use super::super::tool_groups::TOOL_GROUPS;
use super::super::tools_page::TOOL_NAV;
use super::filter::select_group;
use super::state::ToolsDeckState;
use crate::i18n::t;
use crate::ui::{Chip, ChipGroup};

#[component]
pub(super) fn DeckChips(state: ToolsDeckState) -> impl IntoView {
  let total = TOOL_NAV.len();
  let chip_value = Signal::derive(move || state.filter.group.get().unwrap_or_default().to_owned());
  let on_group = Callback::new(move |value: String| {
    let next = TOOL_GROUPS
      .iter()
      .find(|g| g.id == value.as_str())
      .map(|g| g.id);
    select_group(state.filter, state.active, next);
  });

  view! {
    <ChipGroup
      value=chip_value
      on_change=on_group
      aria_label=Signal::derive(move || t("tools.group-filter"))
      class="md-tools-chips"
    >
      <Chip value="" count=Signal::derive(move || total) sm=true>
        {move || t("exam.all")}
      </Chip>
      {TOOL_GROUPS
        .iter()
        .map(|group| {
          let id = group.id;
          let n = group.tools.len();
          view! {
            <Chip value=id.to_owned() count=Signal::derive(move || n) sm=true>
              {move || t(group.name)}
            </Chip>
          }
        })
        .collect_view()}
    </ChipGroup>
  }
}
