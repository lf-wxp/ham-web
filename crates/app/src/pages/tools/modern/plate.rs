//! 页头右侧的台面读数板：工位 / 分组 / 独立路由三格 + 档位计数 + 本地口径。
//!
//! 所有数字从 `TOOL_NAV`、`TOOL_GROUPS`、`TOOL_TIERS`、`TOOL_WORKBENCHES` 与注册表现算，
//! 页面不写死读数。

use leptos::prelude::*;

use super::super::tool_groups::TOOL_GROUPS;
use super::super::tools_page::{TOOL_NAV, tier_counts};
use crate::i18n::t;

#[component]
pub(super) fn ToolsPlate() -> impl IntoView {
  let total = TOOL_NAV.len();
  let group_count = TOOL_GROUPS.len();
  let route_total = ham_web_core::registry::MODULES
    .iter()
    .filter(|m| m.group == Some(ham_web_core::registry::GROUP_TOOL_CALC))
    .count();
  let (a, b, c1, c2) = tier_counts();
  let tiers = format!("A {a} · B {b} · C1 {c1} · C2 {c2}");

  view! {
    <aside class="md-tools-plate" aria-label=move || t("tools.deck-plate-kicker")>
      <span class="md-tools-plate-k">{move || t("tools.deck-plate-kicker")}</span>
      <div class="md-tools-plate-grid">
        <div>
          <b>{total}</b>
          <i>{move || t("tools.deck-plate-stations")}</i>
        </div>
        <div>
          <b>{group_count}</b>
          <i>{move || t("exam.group")}</i>
        </div>
        <div>
          <b>{route_total}</b>
          <i>{move || t("tools.deck-plate-routes")}</i>
        </div>
      </div>
      <span class="md-tools-plate-note">{tiers}</span>
      <span class="md-tools-plate-foot">{move || t("tools.deck-plate-foot")}</span>
    </aside>
  }
}
