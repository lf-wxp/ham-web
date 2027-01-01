//! 四档功率限值条：`< 1 W` / `≤ 5 W` / `≤ 10 W` / `20 W`，按「更小 → 更大」排列。
//!
//! 四档没有编号，也不是数值轴：限值来自 `QRP_TIER_META`，名称与注经词条映射；
//! 上沿 2px 色条只区分极小功率 / 传统口径 / 机型降功率，不表示能力高低。

use ham_web_core::qrp::QRP_TIER_META;
use leptos::prelude::*;

use super::labels::{tier_name_text, tier_note_text};
use crate::i18n::t;

#[component]
pub(super) fn QrpTierStrip() -> impl IntoView {
  let tiers = QRP_TIER_META
    .iter()
    .map(|meta| {
      let tone = meta.tone;
      let limit = meta.limit;
      let name = meta.name;
      let note = meta.note;
      view! {
        <div class="md-qrp-tier" data-tone=tone role="listitem">
          <b class="md-qrp-tier-limit md-mono">{limit}</b>
          <span class="md-qrp-tier-name">{move || tier_name_text(name)}</span>
          <i class="md-qrp-tier-note">{move || tier_note_text(note)}</i>
        </div>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-qrp-ladder"
      role="list"
      aria-label=Signal::derive(move || t("knowledge.qrp-ladder-aria"))
    >
      {tiers}
    </div>
  }
}
