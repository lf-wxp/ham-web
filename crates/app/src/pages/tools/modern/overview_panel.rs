//! 桌面端的工具索引：设计板的「工具索引 / TOOL INDEX」通栏面板。
//!
//! 版式按设计板：面板头（标题 + 总数）→ 搜索框 + 分组胶囊 → 五组对照表
//! （分组 / 代表工具 / 数量）。点分组名跳到该组第一个计算器；搜索命中某个工具时，
//! 该组的第一条命中就是跳转目标，代表工具一列改成显示命中项。
//!
//! 这里没有左侧固定导航：索引是页头下方的一张通栏面板（设计板原样）；
//! 窄屏把它收进右下角悬浮目录（`ToolIndex`），本面板在窄屏不挂载（见 `page.rs`）。
//!
//! 表格行按组 id 键控，「当前组」走 `Memo`：滚动高亮每换一个计算器都会通知，
//! 但只有跨组时才改行上的属性；不重建行，点完组名按钮后键盘焦点还留在按钮上
//! （点击会触发跳转与滚动，滚动又会改高亮）。

use leptos::prelude::*;

use super::super::tool_groups::{group_of, key_of};
use super::super::tools_page::TOOL_NAV;
use super::filter::{VisibleGroup, rows_of, use_tool_filter};
use super::filter_bar::ToolFilterBar;
use super::links::ToolLinks;
use crate::i18n::{t, tp};
use crate::ui::{
  Button, Size, Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow,
  Variant,
};

#[component]
pub(super) fn ToolOverview(
  /// 当前滚动到哪个工具（用来把当前组那一行标成选中）。
  active: Signal<Option<&'static str>>,
  on_pick: Callback<&'static str>,
) -> impl IntoView {
  let filter = use_tool_filter();
  let visible: Signal<Vec<VisibleGroup>> = filter.visible.into();
  let total = TOOL_NAV.len();
  // 全部工具默认展开：这是「看到全部 66 项」的入口，收起后回到五组摘要。
  let all_open = RwSignal::new(true);
  let active_group = Memo::new(move |_| active.get().and_then(group_of).map(|g| g.id));
  let has_rows = Memo::new(move |_| visible.with(|groups| !groups.is_empty()));

  view! {
    <section
      class="md-panel md-panel-flush md-tools-index"
      aria-labelledby="tools-index-title"
      data-tools-index="true"
    >
      <h2 id="tools-index-title" class="md-section-title">
        <span>{move || t("tools.tool-index")}</span>
        <span class="md-label md-card-meta">
          {move || tp("tools.group-count", total, &[&total.to_string()])}
        </span>
      </h2>
      <div class="p-4">
        <ToolFilterBar filter=filter />
        <p class="md-muted md-sm mt-3">{move || t("tools.index-note")}</p>

        <Show
          when=move || has_rows.get()
          fallback=move || {
            view! { <p class="md-muted md-sm py-3" role="status">{move || t("tools.no-match")}</p> }
          }
        >
          <div class="mt-4">
            <Table
              density=TableDensity::Compact
              wrapper_class="md-table-fit"
              aria_label=Signal::derive(move || t("tools.tool-index"))
            >
              <TableHead>
                <TableRow>
                  <TableHeader>{move || t("exam.group")}</TableHeader>
                  <TableHeader>{move || t("tools.table-representative")}</TableHeader>
                  <TableHeader>{move || t("tools.table-count")}</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                <For
                  each=move || visible.with(|groups| groups.iter().map(|(g, _)| *g).collect::<Vec<_>>())
                  key=|g| g.id
                  children=move |g| {
                    let rows = Signal::derive(move || rows_of(visible, g.id));
                    // 搜索态：跳到第一条命中；空搜索：跳到组内第一个工具。
                    let target = move || {
                      // 搜索态：跳到第一条命中；空搜索：跳到组内第一个工具。
                      // 组非空由 `tool_groups` 的单测守着，这里仍不直接下标：wasm 里
                      // panic 会让整页白屏，退回组 id 最多是不滚动。
                      rows
                        .with(|r| r.first().map(|(id, _)| *id))
                        .or_else(|| g.tools.first().copied())
                        .unwrap_or(g.id)
                    };
                    let reps = move || {
                      let keys: Vec<&'static str> = if filter.searching.get() {
                        rows.with(|r| r.iter().take(4).map(|(_, key)| *key).collect())
                      } else {
                        g.reps.iter().copied().map(key_of).collect()
                      };
                      keys
                        .into_iter()
                        .map(crate::data::core_text_tracked)
                        .collect::<Vec<_>>()
                        .join(" · ")
                    };
                    let selected = Signal::derive(move || active_group.get() == Some(g.id));
                    view! {
                      <TableRow selected=selected>
                        <TableCell>
                          <button
                            type="button"
                            class="md-link"
                            aria-current=move || selected.get().then_some("true")
                            on:click=move |_| on_pick.run(target())
                          >
                            {move || t(g.name)}
                          </button>
                        </TableCell>
                        <TableCell>{reps}</TableCell>
                        <TableCell numeric=true>{g.tools.len()}</TableCell>
                      </TableRow>
                    }
                  }
                />
              </TableBody>
            </Table>
          </div>
        </Show>

        <div class="md-rule my-4"></div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="md-label">{move || t("tools.all-tools")}</p>
          <Button
            variant=Variant::Ghost
            size=Size::Sm
            aria_expanded=Signal::derive(move || all_open.get())
            aria_controls="tools-all-list"
            on_click=Callback::new(move |_| all_open.update(|v| *v = !*v))
          >
            {move || {
              if all_open.get() {
                t("tools.collapse-all")
              } else {
                t("tools.expand-all")
              }
            }}
          </Button>
        </div>
        // 用 `hidden` 而不是 `<Show>`：收起时元素仍在 DOM 里，`aria-controls` 才不会悬空；
        // 列表建一次就够，展开 / 收起不重建 66 行。
        <div id="tools-all-list" class="mt-3" hidden=move || !all_open.get()>
          <ToolLinks groups=visible active=active on_pick=on_pick columns=true />
        </div>
      </div>
    </section>
  }
}
