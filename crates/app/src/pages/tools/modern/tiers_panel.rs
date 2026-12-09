//! 四档复杂度面板（设计板「四档复杂度 / 形态对照」）。
//!
//! 设计板里它是一张四行表；产品里落成四块同权重的读数块 —— 档位只决定参数列右侧
//! 放什么（一条结果条 / 多条结果 + 表 / 图联动 / 独立工作台），四块比一张带「源码判据」
//! 的设计表更适合页面。数量从 `TOOL_TIERS` / `TOOL_WORKBENCHES` 现算。

use leptos::prelude::*;

use super::super::tools_page::{TOOL_TIERS, TOOL_WORKBENCHES, ToolTier};
use crate::i18n::t;
use crate::kit_modern::ModernTile;

#[component]
pub(super) fn ToolTiers() -> impl IntoView {
  let a = TOOL_TIERS
    .iter()
    .filter(|(_, tier)| *tier == ToolTier::A)
    .count();
  let b = TOOL_TIERS
    .iter()
    .filter(|(_, tier)| *tier == ToolTier::B)
    .count();
  let c1 = TOOL_TIERS
    .iter()
    .filter(|(_, tier)| *tier == ToolTier::C1)
    .count();
  let c2 = TOOL_WORKBENCHES.len();

  view! {
    <section class="md-panel md-panel-flush" aria-labelledby="tool-tiers-title">
      <h2 id="tool-tiers-title" class="md-section-title">
        {move || t("tools.tier-legend")}
      </h2>
      <div class="p-4">
        <p class="md-muted md-sm">{move || t("tools.tier-note")}</p>
        <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <ModernTile
            label=Signal::derive(move || "A".to_owned())
            value=Signal::derive(move || a.to_string())
            note=Signal::derive(move || t("tools.tier-a-short"))
          />
          <ModernTile
            label=Signal::derive(move || "B".to_owned())
            value=Signal::derive(move || b.to_string())
            note=Signal::derive(move || t("tools.tier-b-short"))
          />
          <ModernTile
            label=Signal::derive(move || "C1".to_owned())
            value=Signal::derive(move || c1.to_string())
            note=Signal::derive(move || t("tools.tier-c1-short"))
          />
          <ModernTile
            label=Signal::derive(move || "C2".to_owned())
            value=Signal::derive(move || c2.to_string())
            note=Signal::derive(move || t("tools.tier-c2-short"))
          />
        </div>
      </div>
    </section>
  }
}
