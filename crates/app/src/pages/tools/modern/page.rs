//! 小工具页（现代风）：页头 + 通栏工具索引 + 通栏四档面板 + 五段计算器 + C2 工作台。
//!
//! 桌面端没有左侧固定导航：索引是设计板里页头下方的通栏面板（`ToolOverview`）；
//! 窄屏把同一份目录收进右下角悬浮菜单的抽屉（`ToolIndex`）。页头徽标给出两个真实读数：
//! `TOOL_NAV` 的工具总数与注册表里「计算 · 解码」分组的独立路由数。
//!
//! 首帧：通栏索引只在桌面宽度挂载（窄屏有抽屉里的另一份目录，两份都建是白建）；
//! 位于计算器之后的 C2 入口包 `Deferred`。**计算器小节本身不包**：它们的外壳要立刻在场，
//! 目录点击 / 锚点直达 / 滚动高亮都按 `id` 找它们，分批挂主体已由 `ToolMount` 负责；
//! 同理它们**之前**的块（索引、四档面板）也不延迟，否则挂上时会把已经滚到的锚点顶走。

use leptos::prelude::*;

use super::super::tool_groups::PAGE_ORDER;
use super::super::tools_page::{TOOL_NAV, jump_to};
use super::group_sections::ToolGroupSections;
use super::index_panel::ToolIndex;
use super::overview_panel::ToolOverview;
use super::tiers_panel::ToolTiers;
use super::workbenches::ToolWorkbenches;
use crate::components::common::Deferred;
use crate::i18n::{t, tp};
use crate::kit_modern::motion::use_scroll_spy;
use crate::kit_modern::{ModernMenuDrawer, ModernPageHead, ModernScrollTop};
use crate::ui::{Badge, BadgeTone};

#[component]
pub(crate) fn ModernToolsPage(mount: super::super::tool_mount::ToolMount) -> impl IntoView {
  let nav_open = RwSignal::new(false);
  // 目录落点：滚到哪个计算器，目录里就亮哪一条（桌面索引表把工具折成组高亮）。
  // 按页面顺序给 id（按分组铺开），不是 `TOOL_NAV` 的顺序，见 `PAGE_ORDER`。
  let spy = use_scroll_spy(PAGE_ORDER.iter().map(|&(id, _)| id).collect());

  // 与 `ModernMenuDrawer` 的按钮同一条断点（768）：宽屏看通栏索引，窄屏看抽屉。
  let wide = crate::media::use_media_query(crate::media::MD_UP);

  let tool_total = TOOL_NAV.len();
  let route_total = ham_web_core::registry::MODULES
    .iter()
    .filter(|m| m.group == Some(ham_web_core::registry::GROUP_TOOL_CALC))
    .count();

  view! {
    <div class="md-root">
      <div class="md-page" data-tools-page="true">
        <ModernPageHead
          title=Signal::derive(move || t("shell.calculators"))
          subtitle=Signal::derive(move || t("tools.page-lede"))
          badge=ViewFn::from(move || {
            view! {
              <span class="inline-flex flex-wrap items-center gap-2">
                <Badge tone=BadgeTone::Blue>
                  {move || tp("tools.tool-count", tool_total, &[&tool_total.to_string()])}
                </Badge>
                <Badge>
                  {move || {
                    tp("tools.route-count", route_total, &[&route_total.to_string()])
                  }}
                </Badge>
              </span>
            }
          })
        />

        // 窄屏：目录收进右下角悬浮按钮的抽屉（>=768 按钮隐藏，由页头下方的索引面板接管）。
        <ModernMenuDrawer
          open=nav_open
          title=Signal::derive(move || t("tools.tool-catalogue"))
          button_label=Signal::derive(move || t("tools.tool-catalogue"))
        >
          <ToolIndex
            active=spy
            on_pick=Callback::new(move |id| {
              jump_to(mount, id);
              nav_open.set(false);
            })
          />
        </ModernMenuDrawer>

        <div class="flex flex-col gap-6">
          <Show when=move || wide.get()>
            <ToolOverview active=spy on_pick=Callback::new(move |id| jump_to(mount, id)) />
          </Show>
          <ToolTiers />
          <ToolGroupSections />
          <Deferred min_height="12rem">
            <ToolWorkbenches />
          </Deferred>
        </div>

        <ModernScrollTop />
      </div>
    </div>
  }
}
