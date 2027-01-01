//! 02 活动账本：十场活动按下一届开始时间排成连续的季度段，每段一组细横条头 + 连续账本行；
//! 季度只按下一届所在月份分组，季度段本身保持日期顺序（跨年时同名季度段可再次出现）。
//!
//! 面板走 `flush=true`（整宽账本行与季度头），行与脚注自带 14px 内距；保留旧页日期脚注，
//! 并附季度分组口径。

use ham_web_core::events::{quarter_groups, schedule};
use leptos::prelude::*;

use super::event_row::EvEventRow;
use super::labels::{
  ledger_meta_text, next_event, quarter_range_text, quarter_years_text, unit_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EvLedgerPanel(today: (i32, u32, u32)) -> impl IntoView {
  let scheduled = schedule(today);
  let next_index = next_event(today).index;

  let quarters = quarter_groups(&scheduled)
    .into_iter()
    .map(|group| {
      let quarter = group.quarter;
      let items = group.items;
      let count = items.len();
      let years = quarter_years_text(&items);
      let rows = items
        .iter()
        .map(|item| {
          view! { <EvEventRow entry=*item is_next=item.index == next_index /> }
        })
        .collect_view();

      view! {
        <div class="md-ev-quarter">
          <div class="md-ev-quarter-head">
            <span class="md-ev-quarter-q md-mono">{format!("Q{quarter}")}</span>
            <span class="md-ev-quarter-range md-mono">
              {move || quarter_range_text(&years, quarter)}
            </span>
            <span class="md-ev-quarter-count md-mono">
              {move || unit_count_text(count)}
            </span>
          </div>
          <ol class="md-ev-list">{rows}</ol>
        </div>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ev-ledger-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ev-ledger-title"
      aria_labelledby="md-ev-ledger-title"
      id="md-ev-ledger"
      title=TextValue::i18n("knowledge.ev-ledger-title")
      meta=TextValue::from(Signal::derive(ledger_meta_text))
    >
      <div class="md-ev-ledger-head">
        <p class="md-ev-ledger-kicker">{move || t("knowledge.events-all-year-sorted")}</p>
        <p class="md-ev-ledger-intro">{move || t("knowledge.ev-ledger-intro")}</p>
      </div>
      {quarters}
      <div class="md-ev-ledger-foot">
        <ModernPanelFoot>
          {move || t("knowledge.dates-follow-the-usual")}
        </ModernPanelFoot>
        <ModernPanelFoot>{move || t("knowledge.ev-ledger-foot")}</ModernPanelFoot>
      </div>
    </ModernPanel>
  }
}
