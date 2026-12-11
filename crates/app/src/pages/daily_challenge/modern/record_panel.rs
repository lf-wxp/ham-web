//! 今日战绩（idle 右栏）：今日成绩、连续挑战、最长挑战三行读数 + 本机保存说明。
//!
//! 口径与核心一致：`today_result` 来自 `results.days[today]`，连续 / 最长来自
//! `current_streak` / `longest_streak`。没有任何历史时显示 `—`，不写 0 冒充数据；
//! 有历史但连续为 0 时如实显示 `0 天`（真实的断连）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::TextValue;

use super::super::DailyState;
use super::model::streak_rows;
use super::stat_rows::StatRows;

/// 今日战绩。
#[component]
pub(super) fn RecordPanel(state: DailyState) -> impl IntoView {
  let rows = Signal::derive(move || {
    let today = state
      .results
      .with(|r| state.today.with_value(|day| r.days.get(day).copied()));
    let mut rows = vec![(
      t("learning.daily-today"),
      today.map_or_else(
        || "—".to_owned(),
        |r| format!("{} / {} · {}%", r.correct, r.total, r.percent()),
      ),
    )];
    rows.extend(streak_rows(state));
    rows
  });

  view! {
    <ModernPanel title=TextValue::i18n("learning.daily-record")>
      <div class="md-daily-record-wrap">
        <StatRows rows=rows />
        <p class="md-daily-note">{move || t("learning.daily-saved-on-device")}</p>
      </div>
    </ModernPanel>
  }
}
