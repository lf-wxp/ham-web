//! 工具索引的筛选条：搜索框 + 五组胶囊。桌面索引面板与窄屏抽屉共用。
//!
//! 布局按容器宽度换行：桌面是「输入框 + 胶囊」一行，窄屏（<640）自动堆成上下两段。

use leptos::prelude::*;

use super::super::tool_groups::TOOL_GROUPS;
use super::filter::ToolFilter;
use crate::cn::cn;
use crate::i18n::t;
use crate::kit_modern::ModernInput;
use crate::ui::{Chip, ChipGroup};

#[component]
pub(super) fn ToolFilterBar(
  filter: ToolFilter,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  view! {
    <div class=cn(&["flex flex-col gap-3 sm:flex-row sm:items-center", &class])>
      <ModernInput
        value=Signal::derive(move || filter.query.get())
        on_input=Callback::new(move |v: String| filter.query.set(v))
        placeholder=Signal::derive(move || t("tools.filter-tools"))
        aria_label=Signal::derive(move || t("tools.filter-label"))
        kind=Signal::derive(move || "search".to_owned())
        class="w-full sm:max-w-xs"
      />
      <ChipGroup
        value=Signal::derive(move || filter.group.get().unwrap_or_default().to_owned())
        on_change=Callback::new(move |v: String| {
          filter
            .group
            .set(TOOL_GROUPS.iter().find(|g| g.id == v.as_str()).map(|g| g.id));
        })
        aria_label=Signal::derive(move || t("tools.group-filter"))
      >
        <Chip value=String::new() sm=true>{move || t("exam.all")}</Chip>
        {TOOL_GROUPS
          .iter()
          .map(|g| {
            let id = g.id;
            view! {
              <Chip value=id.to_owned() sm=true>{move || t(g.name)}</Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
    </div>
  }
}
