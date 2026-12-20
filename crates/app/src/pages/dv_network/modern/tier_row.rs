//! 一级 Tier 行：竖梯轨 + 圆点（只有 Tier II 填蓝）+ Tier 名与呈现标签 + 原文。
//!
//! Tier 名与说明来自 `dmr_tiers()[index]`（`DMR_BASICS` 后 3 条，经知识库词典）；
//! 「最常用」写在 Tier II 的说明里，不代表本页推荐。

use ham_web_core::dv_network::dmr_tiers;
use leptos::prelude::*;

use super::TIER_META;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TierRow(index: usize) -> impl IntoView {
  let (name, text) = dmr_tiers()[index];
  let meta = &TIER_META[index];

  view! {
    <div class="md-dvn-tier" data-tier=meta.key data-hot=if meta.hot { "1" } else { "0" }>
      <span class="md-dvn-tier-rail" aria-hidden="true">
        <i class="md-dvn-tier-dot"></i>
      </span>
      <div class="md-dvn-tier-id">
        <span class="md-dvn-tier-name md-mono">{move || kt_tracked(name)}</span>
        <span class="md-dvn-tier-tag">{move || t(meta.tag_key)}</span>
      </div>
      <p class="md-dvn-tier-text">{move || kt_tracked(text)}</p>
    </div>
  }
}
