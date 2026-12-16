//! 工位目录：搜索 + 分组胶囊 + 五组 66 行 + 第 06 组独立工作台 + 脚注 / 空态。
//!
//! 目录与全图共用同一份筛选与当前工位；搜索只改行的 `hidden`，不重建整份目录。
//! 桌面是 300px 吸顶侧栏，窄屏同一份内容既用于 768–899 的展开列表，也用于
//! `ModernMenuDrawer` 抽屉（后者另见 `drawer_deck.rs`）。

use leptos::prelude::*;

use super::super::tool_groups::{TOOL_GROUPS, ToolGroup};
use super::super::tools_page::{TOOL_NAV, TOOL_WORKBENCHES, tier_counts};
use super::c2_links::C2Links;
use super::deck_chips::DeckChips;
use super::deck_group::DeckGroup;
use super::state::ToolsDeckState;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernInput};

#[component]
pub(super) fn ToolDeck(state: ToolsDeckState) -> impl IntoView {
  let total = TOOL_NAV.len();
  let (a, b, c1, c2) = tier_counts();
  let on_pick = Callback::new(move |id: &'static str| {
    state.active.set(id);
    state.cat_open.set(false);
  });
  let groups: Vec<(usize, ToolGroup)> = TOOL_GROUPS.iter().copied().enumerate().collect();
  let c2_group_no = format!("{:02}", TOOL_GROUPS.len() + 1);

  view! {
    <aside class="md-tools-deck" aria-label=move || t("tools.deck-catalog") data-tools-deck="true">
      <div class="md-tools-deck-head">
        <span class="md-tools-deck-title">{move || t("tools.deck-tree-title")}</span>
        <span class="md-tools-deck-count">
          <b>{move || state.filter.hit.get()}</b>
          {format!(" / {total}")}
        </span>
      </div>

      <div class="md-tools-search">
        <ModernInput
          value=Signal::derive(move || state.filter.query.get())
          on_input=Callback::new(move |v: String| state.filter.query.set(v))
          kind=Signal::derive(|| "search".to_owned())
          placeholder=Signal::derive(move || t("tools.filter-tools"))
          aria_label=Signal::derive(move || t("tools.filter-label"))
          prefix=ViewFn::from(|| view! { <ModernIcon kind=MIcon::Search /> })
        />
      </div>

      <DeckChips state=state />

      <nav class="md-tools-groups" aria-label=move || t("tools.deck-nav-label")>
        <For
          each={move || groups.clone()}
          key={|(_, group)| group.id}
          children={move |(index, group)| {
            view! {
              <DeckGroup
                group=group
                group_index=index + 1
                filter=state.filter
                active=Signal::from(state.active)
                on_pick=on_pick
              />
            }
          }}
        />
        <div
          class="md-tools-group md-tools-group--c2"
          hidden=move || !state.filter.c2_visible.get()
        >
          <div class="md-tools-group-head">
            <span class="md-tools-group-no" aria-hidden="true">{c2_group_no}</span>
            <span class="md-tools-group-name">{move || t("tools.deck-c2-group")}</span>
            <span class="md-tools-group-count">{TOOL_WORKBENCHES.len()}</span>
          </div>
          <div class="md-tools-group-list">
            <C2Links />
          </div>
        </div>
      </nav>

      <div class="md-tools-deck-foot">
        <span class="md-tools-deck-tiers">{format!("A {a} · B {b} · C1 {c1} · C2 {c2}")}</span>
        <span class="md-tools-deck-note">{move || t("tools.deck-tier-note")}</span>
      </div>

      <div class="md-tools-empty" hidden={move || state.filter.hit.get() > 0}>
        <span role="status">{move || t("tools.deck-empty")}</span>
        <button
          type="button"
          class="md-tools-clear"
          on:click=move |_| state.filter.clear()
        >
          {move || t("tools.deck-clear")}
        </button>
      </div>
    </aside>
  }
}
