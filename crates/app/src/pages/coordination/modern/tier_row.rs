//! 层级梯的一行：`L0–L4` 节点 + 名称 / scope chip / 职责标签 + 说明。
//!
//! 名称与说明来自 `COORDINATION_TIERS[index]`，编号、scope 与职责来自
//! `COORDINATION_TIER_META[index]`；`data-scope` 决定节点与 scope chip 的颜色。

use ham_web_core::coordination::{COORDINATION_TIER_META, COORDINATION_TIERS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn TierRow(index: usize) -> impl IntoView {
  let (name, desc) = COORDINATION_TIERS[index];
  let meta = COORDINATION_TIER_META[index];

  view! {
    <li class="md-co-tier" data-scope=meta.scope_key.as_str()>
      <span class="md-co-tier-no md-mono">{meta.no}</span>
      <div class="md-co-tier-body">
        <div class="md-co-tier-head">
          <h3>{translated(name)}</h3>
          <span class="md-co-tier-scope">{translated(meta.scope)}</span>
          <span class="md-co-tier-role md-mono">{translated(meta.role)}</span>
        </div>
        <p>{translated(desc)}</p>
      </div>
    </li>
  }
}
