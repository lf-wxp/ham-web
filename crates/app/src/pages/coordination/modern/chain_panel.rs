//! 页头右栏「协调链」：L0–L4 五行，每行是层级编号 + 短名 + 职责。
//!
//! 只表层级顺序，不是导航；完整名称与说明在 02。短名、scope 与职责来自
//! `COORDINATION_TIER_META`（经知识库词典），`data-scope` 决定编号颜色。

use ham_web_core::coordination::COORDINATION_TIER_META;
use leptos::prelude::*;

use super::{tier_unit_text, translated};
use crate::i18n::t;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let rows = COORDINATION_TIER_META
    .iter()
    .map(|meta| {
      view! {
        <li class="md-co-chain-row" data-scope=meta.scope_key.as_str()>
          <span class="md-co-chain-no md-mono">{meta.no}</span>
          <span class="md-co-chain-name">{translated(meta.short)}</span>
          <span class="md-co-chain-role md-mono">{translated(meta.role)}</span>
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-co-chain">
      <div class="md-co-chain-head">
        <span>{move || t("knowledge.co-chain-title")}</span>
        <span class="md-mono">{move || tier_unit_text()}</span>
      </div>
      <ol class="md-co-chain-list">{rows}</ol>
      <p class="md-co-chain-note">{move || t("knowledge.co-chain-note")}</p>
    </div>
  }
}
