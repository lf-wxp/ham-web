//! 小工具页（现代风 · CALC DECK）：页头台面读数 → 台面（工位目录 + 单工位工作区）
//! → 工位全图 → 档位图例 → 专用工作台。
//!
//! 设计板：`docs/design/modern/s9/src/pages/tools.js` 与
//! `docs/design/modern/s9-tools-page-redesign.md`。状态由 `use_tools_deck` 持有：
//! 一次只挂当前工位，筛选同步作用于目录与全图，当前工位不跟着搜索跳；
//! `/tools#<id>` 选中该工位，`#backup` 仍 `replace` 到 `/backup`。不写存储、不发请求。

use leptos::prelude::*;
use leptos_router::NavigateOptions;
use leptos_router::hooks::use_location;

use super::super::tools_page::TOOL_NAV;
use super::bench::Bench;
use super::drawer_deck::DrawerDeck;
use super::head::ToolsHead;
use super::map::ToolMap;
use super::rigs::DedicatedRigs;
use super::state::use_tools_deck;
use super::tier_legend::TierLegend;
use crate::components::common::Deferred;
use crate::i18n::t;
use crate::kit_modern::{ModernMenuDrawer, ModernScrollTop};

#[component]
pub(crate) fn ModernToolsPage() -> impl IntoView {
  let state = use_tools_deck();

  // 深链：`/tools#<id>` 选中该工位（不滚动、不闪）；旧备份锚点转到 `/backup`。
  let hash = use_location().hash;
  let navigate = leptos_router::hooks::use_navigate();
  Effect::new(move |_| {
    let Some(id) = hash
      .get()
      .strip_prefix('#')
      .filter(|id| !id.is_empty())
      .map(str::to_owned)
    else {
      return;
    };
    if id == "backup" {
      navigate(
        "/backup",
        NavigateOptions {
          replace: true,
          ..Default::default()
        },
      );
      return;
    }
    if let Some((tool_id, _)) = TOOL_NAV.iter().find(|(tool_id, _)| *tool_id == id) {
      state.active.set(*tool_id);
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-tools-page" data-tools-page="true">
        <ToolsHead />

        <div class="md-tools">
          <Bench state=state />

          <Deferred min_height="12rem">
            <ToolMap state=state />
          </Deferred>

          <Deferred min_height="7rem">
            <TierLegend />
          </Deferred>

          <Deferred min_height="10rem">
            <DedicatedRigs />
          </Deferred>
        </div>

        <ModernMenuDrawer
          open=state.drawer_open
          title=Signal::derive(move || t("tools.deck-catalog"))
          button_label=Signal::derive(move || t("tools.deck-catalog"))
        >
          <DrawerDeck state=state />
        </ModernMenuDrawer>

        <ModernScrollTop />
      </div>
    </div>
  }
}
