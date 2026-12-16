//! 最近 14 天作答（D）：范围行、14 根柱（逐柱 tooltip）、总量与峰值。
//!
//! 柱高按 14 天峰值归一，今天一根实心 `--md-blue`、其余 55%；0 题只留 2px 基线刻度。
//! 全零时保留基线与「共 0 题」，柱区居中 `NO SIGNAL` 与空态说明，不画假柱。
//! 整图一个 `role="img"` 名称，不逐柱加 Tab 停靠。

use ham_web_core::study_plan::{DayTally, answered_totals};
use leptos::prelude::*;

use crate::components::study_plan_card::bar_tooltip;
use crate::i18n::{t, tp, tp_around};
use crate::kit_modern::ModernPanel;
use crate::ui::intl::date_iso;
use crate::ui::{TextValue, Tooltip};

#[component]
pub(super) fn HistoryPanel(recent: Vec<(String, DayTally)>) -> impl IntoView {
  let first_day = recent
    .first()
    .map(|(day, _)| day.clone())
    .unwrap_or_default();
  let last_day = recent
    .last()
    .map(|(day, _)| day.clone())
    .unwrap_or_default();
  let (total, peak) = answered_totals(&recent);
  let len = recent.len();

  let chart = if total > 0 {
    view! {
      <div
        class="md-scal-bars"
        role="img"
        aria-label=move || {
          tp(
            "learning.history-chart-label",
            total,
            &[&total.to_string(), &peak.to_string()],
          )
        }
      >
        {recent
          .into_iter()
          .enumerate()
          .map(|(index, (day, tally))| {
            let answered = tally.answered;
            let new = tally.new;
            let is_today = index + 1 == len;
            let pct = if answered > 0 && peak > 0 {
              (((f64::from(answered) / f64::from(peak)) * 100.0).round() as u32).max(3)
            } else {
              0
            };
            let tip = bar_tooltip(&day, answered, new);
            view! {
              <div
                class="md-scal-bar-col"
                data-zero=(answered == 0).then_some("1")
                data-today=is_today.then_some("1")
              >
                <Tooltip class="md-scal-hist-wrap" label=tip>
                  <i
                    class="md-scal-hist"
                    aria-hidden="true"
                    style=format!("height: {pct}%")
                  ></i>
                </Tooltip>
              </div>
            }
          })
          .collect_view()}
      </div>
    }
    .into_any()
  } else {
    view! {
      <div
        class="md-scal-bars md-scal-bars-empty"
        role="img"
        aria-label=move || t("learning.history-empty")
      >
        <span class="md-label">{move || t("rpg.dex-no-signal")}</span>
        <span class="md-scal-bars-empty-title">{move || t("learning.history-empty")}</span>
      </div>
    }
    .into_any()
  };

  view! {
    <ModernPanel
      title=TextValue::i18n("common.last-14-days")
      meta=TextValue::i18n("learning.history-include-today")
      class="md-scal-history-panel"
    >
      <div class="md-scal-history">
        <div class="md-scal-history-range">
          {move || {
            format!(
              "{} → {} · {}",
              date_iso(&first_day),
              date_iso(&last_day),
              t("radio.all-banks")
            )
          }}
        </div>
        {chart}
        <div class="md-scal-history-summary">
          {move || {
            let (before, after) = tp_around("common.questions-total", total);
            view! { <span>{before}<b class="md-mono">{total}</b>{after}</span> }
          }}
          " · "
          {move || {
            let (before, after) = tp_around("learning.history-peak", peak);
            view! { <span>{before}<b class="md-mono">{peak}</b>{after}</span> }
          }}
        </div>
      </div>
    </ModernPanel>
  }
}
