//! 档位图例（`TIER LEGEND`）：四格 A / B / C1 / C2 + 旧副标题的整句说明（三语整句单条，避免中文拼接空格）。
//! 数量从 `TOOL_TIERS` / `TOOL_WORKBENCHES` 现算。

use leptos::prelude::*;

use super::super::tools_page::tier_counts;
use super::tier_card::TierCard;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn TierLegend() -> impl IntoView {
  let (a, b, c1, c2) = tier_counts();
  let a_s = a.to_string();
  let b_s = b.to_string();
  let c1_s = c1.to_string();
  let c2_s = c2.to_string();

  view! {
    <ModernPanel
      title=TextValue::i18n("tools.deck-tier-title")
      meta=Signal::derive(move || tf("tools.deck-tier-meta", &[&a_s, &b_s, &c1_s, &c2_s]))
    >
      <div class="md-tools-tiers">
        <div class="md-tools-tiergrid">
          <TierCard
            code="A"
            count=a
            title_key="tools.tier-a-short"
            note_key="tools.deck-tier-a-note"
          />
          <TierCard
            code="B"
            count=b
            title_key="tools.tier-b-short"
            note_key="tools.deck-tier-b-note"
          />
          <TierCard
            code="C1"
            count=c1
            title_key="tools.tier-c1-short"
            note_key="tools.deck-tier-c1-note"
          />
          <TierCard
            code="C2"
            count=c2
            title_key="tools.tier-c2-short"
            note_key="tools.deck-tier-c2-note"
          />
        </div>
        <p class="md-tools-tiers-note">
          {move || t("tools.deck-tier-foot")}
        </p>
      </div>
    </ModernPanel>
  }
}
