//! 台面（`BENCH`）：面板头 + 移动条 + 左侧工位目录 + 右侧当前工位。
//!
//! ≥900 目录是 300px 吸顶侧栏；768–899 由移动条按钮展开同一份目录；
//! <768 目录收进 `ModernMenuDrawer` 抽屉（由 `page.rs` 统一挂载）。
//! `<900` 的目录显隐由 `data-cat` + CSS 控制，工位内容始终优先展示。

use leptos::prelude::*;

use super::super::tool_groups::order_of;
use super::super::tools_page::TOOL_NAV;
use super::deck::ToolDeck;
use super::state::ToolsDeckState;
use super::work_bay::WorkBay;
use crate::components::common::StickyPanel;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn Bench(state: ToolsDeckState) -> impl IntoView {
  let total = TOOL_NAV.len();
  // 目录只在真正可见时挂载：<768 由抽屉接管（不建 66 行隐藏 DOM），768–899 展开后才建，
  // ≥900 桌面恒挂载。用 px 媒体查询与 CSS 断点精确对齐（rem 受浏览器默认字号影响会错位）。
  let md_up = crate::media::use_media_query("(min-width: 768px)");
  let wide = crate::media::use_media_query("(min-width: 900px)");
  let deck_mounted = move || md_up.get() && (wide.get() || state.cat_open.get());
  let work = move || {
    let id = state.active.get();
    view! { <WorkBay state=state id=id /> }.into_any()
  };
  let current_index = move || order_of(state.active.get()).unwrap_or(1);

  view! {
    <ModernPanel
        id="tools-bench"
        class="md-tools-bench"
        title=TextValue::i18n("tools.deck-bench-title")
        meta=Signal::derive(move || {
          tf(
            "tools.deck-bench-meta",
            &[
              &total.to_string(),
              &format!("{:02}", current_index()),
              &total.to_string(),
            ],
          )
        })
        flush=true
      >
        <div
          class="md-tools-bench-grid"
          data-cat=move || state.cat_open.get().then_some("true")
        >
          <div class="md-tools-mobilebar">
            <button
              type="button"
              class="md-tools-catbtn"
              aria-expanded=move || state.cat_open.get().to_string()
              aria-controls="tools-deck-panel"
              on:click=move |_| state.cat_open.update(|open| *open = !*open)
            >
              <ModernIcon kind=MIcon::Grid />
              {move || t("tools.deck-catalog")}
              <b>{total}</b>
            </button>
            <span class="md-tools-now">
              <i>{move || format!("{} {:02}", t("tools.deck-bay"), current_index())}</i>
              {move || crate::data::core_text_tracked(super::super::tool_registry::title_key_of(state.active.get()))}
            </span>
          </div>

          <div id="tools-deck-panel" class="md-tools-deckwrap">
            <Show when=deck_mounted>
              <StickyPanel class="md-tools-deck-dock">
                <ToolDeck state=state />
              </StickyPanel>
            </Show>
          </div>

          <div class="md-tools-work-slot">{work}</div>
        </div>
    </ModernPanel>
  }
}
