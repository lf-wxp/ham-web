//! 今日打卡（结算右栏）：确认成绩已计入、连续与最长挑战、成绩保存在本机。
//!
//! 结算不提第二个同权重的大数字：分数只在左栏出现一次，这里只给一句
//! 「今日已完成：答对 x / y（z%）」与连击读数。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::TextValue;

use super::super::DailyState;
use super::model::{Tally, streak_rows};
use super::stat_rows::StatRows;

/// 今日打卡。
#[component]
pub(super) fn CheckinPanel(state: DailyState, #[prop(into)] tally: Signal<Tally>) -> impl IntoView {
  let line = Signal::derive(move || tally.get().done_line());
  let rows = Signal::derive(move || streak_rows(state));

  view! {
    <ModernPanel title=TextValue::i18n("learning.daily-checkin")>
      <div class="md-daily-record-wrap">
        <p class="md-daily-checkin-line">{move || line.get()}</p>
        <StatRows rows=rows />
        <p class="md-daily-note">{move || t("learning.daily-saved-on-device")}</p>
      </div>
    </ModernPanel>
  }
}
