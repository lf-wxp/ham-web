//! 五段计算器区块：每段一个「编号 / 组名 / 计数 / 代表工具」头，下接该组的计算器小节。
//!
//! 组的先后与 [`TOOL_GROUPS`] 一致；组内工具保持 `TOOL_NAV` 顺序。区块头是页面级的
//! 「一段开始了」记号，重复使用 `md-label` + `md-section-title` + `md-card-meta`，
//! 不另造卡片 —— 计算器本身才是卡片。

use leptos::prelude::*;

use super::super::tool_groups::{TOOL_GROUPS, key_of};
use super::super::tool_switch::ToolSwitch;
use crate::i18n::{t, tp};

#[component]
pub(super) fn ToolGroupSections() -> impl IntoView {
  view! {
    <div class="space-y-10">
      {TOOL_GROUPS
        .iter()
        .copied()
        .enumerate()
        .map(|(i, g)| {
          let name = g.name;
          // 说明行就是这一组的代表工具名：取真实标题，不另存一份译文（改名时不会两处漂移）。
          let reps = g.reps;
          let tools = g.tools;
          let n = tools.len();
          let heading = format!("tool-group-{}", g.id);
          let heading_id = heading.clone();
          view! {
            <section class="space-y-5" aria-labelledby=heading>
              <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span class="md-label">{format!("{:02}", i + 1)}</span>
                <h2 id=heading_id class="md-section-title">{move || t(name)}</h2>
                <span class="md-label md-card-meta">
                  {move || tp("tools.group-count", n, &[&n.to_string()])}
                </span>
                <p class="md-muted md-sm w-full">
                  {move || {
                    reps
                      .iter()
                      .copied()
                      .map(|id| crate::data::core_text_tracked(key_of(id)))
                      .collect::<Vec<_>>()
                      .join(" · ")
                  }}
                </p>
              </header>
              <div class="space-y-6">
                {tools
                  .iter()
                  .copied()
                  .map(|id| view! { <ToolSwitch id=id /> })
                  .collect_view()}
              </div>
            </section>
          }
        })
        .collect_view()}
    </div>
  }
}
