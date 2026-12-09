//! 窄屏的工具目录（悬浮菜单抽屉里的列表）：筛选条 + 五组目录。
//!
//! 桌面端的全部工具在通栏索引面板里（`ToolOverview` 的「全部工具」）；窄屏没有左侧导航，
//! 同一份目录收进 `ModernMenuDrawer` 的抽屉里，点一条工具后由页面收起抽屉并跳转。

use leptos::prelude::*;

use super::filter::use_tool_filter;
use super::filter_bar::ToolFilterBar;
use super::links::ToolLinks;

#[component]
pub(super) fn ToolIndex(
  /// 滚动高亮（目录当前项）。
  active: Signal<Option<&'static str>>,
  /// 点某一条：页面负责跳转并收起抽屉。
  on_pick: Callback<&'static str>,
) -> impl IntoView {
  let filter = use_tool_filter();

  view! {
    <div class="flex flex-col gap-3">
      <ToolFilterBar filter=filter />
      <ToolLinks
        groups=Signal::derive(move || filter.visible.get())
        active=active
        on_pick=on_pick
      />
    </div>
  }
}
