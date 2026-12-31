//! 04 全年竞赛：7 站按「下一届所在月份」落到 Q1–Q4 四列季度卡。
//!
//! 季度只作呈现分组（1–3 / 4–6 / 7–9 / 10–12 月）；站序仍按 `(wait, month)` 稳定排序。
//! 底部保留季度分组与 12 格开赛条的读法说明（不表示持续时间）。

use ham_web_core::contest_almanac::{quarter_of, schedule};
use leptos::prelude::*;

use super::labels::{quarter_count_text, quarter_months_text, roster_meta_text};
use super::roster_card::CtRosterCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CtRosterPanel(current_month: u32) -> impl IntoView {
  let scheduled = schedule(current_month);

  let quarters = (0..4usize)
    .map(|quarter| {
      let items: Vec<(usize, ham_web_core::contest_almanac::ScheduledContest)> = scheduled
        .iter()
        .enumerate()
        .filter(|(_, item)| quarter_of(item.month) == quarter)
        .map(|(order, &item)| (order, item))
        .collect();
      let count = items.len();
      let cards = items
        .into_iter()
        .map(|(order, item)| {
          view! {
            <CtRosterCard
              order=order as u32 + 1
              item=item
              is_next=order == 0
            />
          }
        })
        .collect_view();

      view! {
        <div class="md-ct-quarter">
          <div class="md-ct-quarter-head">
            <span class="md-ct-quarter-q md-mono">{format!("Q{}", quarter + 1)}</span>
            <span class="md-ct-quarter-months md-mono">
              {move || quarter_months_text(quarter)}
            </span>
            <span class="md-ct-quarter-count md-mono">
              {move || quarter_count_text(count)}
            </span>
          </div>
          <div class="md-ct-quarter-list">{cards}</div>
        </div>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ct-roster-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ct-roster-title"
      aria_labelledby="md-ct-roster-title"
      id="md-ct-roster"
      title=TextValue::i18n("knowledge.ct-roster-title")
      meta=TextValue::from(Signal::derive(roster_meta_text))
    >
      <div class="md-ct-quarters">{quarters}</div>
      <ModernPanelFoot>{move || t("knowledge.ct-roster-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
