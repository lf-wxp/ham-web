//! 近 14 天趋势面板：双段柱 + 图例 + 汇总行 + 空态。
//!
//! 柱高按 14 天最大值归一；下半复习、上半新题；最后 7 列是窗口底色，
//! 一条 14 天日均虚线。逐日数值走通用趋势柱的悬停 / 键盘游标。

use ham_web_core::weekly_report::WeeklyReport;
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::{
  MIcon, ModernPanel, ModernTrendBars, ModernTrendLegend, TrendBar, TrendLegendItem,
  TrendLegendKind,
};
use crate::ui::TextValue;
use crate::ui::intl::decimal;

/// 近 14 天作答趋势。
#[component]
pub(super) fn WeeklyTrend(report: WeeklyReport) -> impl IntoView {
  let week_new = report.week_new;
  let week_review = report.week_review();
  let new_percent = report.new_percent();
  let active_days = report.active_days;
  let mean = report.mean;
  let peak = report
    .peak_day()
    .map(|d| (d.month_day().to_owned(), d.answered));

  let bars: Vec<TrendBar> = report
    .days
    .iter()
    .map(|day| {
      let date = day.month_day().to_owned();
      let total = day.answered;
      let new = day.new;
      let review = day.review();
      let tip = TextValue::from(Signal::derive(move || {
        // 每个数字单独一条短句（一句话只放一个「数量 + 可数名词」），
        // 外层只负责日期与拼接，不承载数量。
        let total_text = tp("common.questions-total", total, &[&total.to_string()]);
        let new_text = tf("learning.weekly-day-new", &[&new.to_string()]);
        let review_text = tp("learning.weekly-day-review", review, &[&review.to_string()]);
        tf(
          "common.pair",
          &[&date, &format!("{total_text} ({new_text} / {review_text})")],
        )
      }));
      TrendBar::new(day.day_label().to_owned(), total, new, tip)
    })
    .collect();

  let legend = vec![
    TrendLegendItem::new(
      TrendLegendKind::New,
      TextValue::from(Signal::derive(|| t("learning.new").trim().to_owned())),
    ),
    TrendLegendItem::new(
      TrendLegendKind::Review,
      TextValue::from(Signal::derive(|| t("learning.reviews").trim().to_owned())),
    ),
    TrendLegendItem::new(
      TrendLegendKind::Mean,
      TextValue::i18n("learning.weekly-legend-mean"),
    ),
  ];

  let empty = ViewFn::from(move || {
    view! {
      <EmptyState
        plain=true
        kicker=TextValue::i18n("rpg.dex-no-signal")
        modern_icon=MIcon::Chart
        title=Signal::derive(move || t("learning.weekly-chart-empty"))
        description=TextValue::from(Signal::derive(move || {
            t("learning.weekly-chart-empty-note")
        }))
      />
    }
  });

  view! {
    <ModernPanel
      title=TextValue::i18n("learning.answering-trend-over-the")
      meta=TextValue::i18n("learning.weekly-chart-meta")
    >
      <div class="md-weekly-trend">
        <ModernTrendBars
          bars=bars
          aria_label=TextValue::i18n("learning.weekly-chart-aria")
          window_start=report.window_start()
          window_labels=(
            TextValue::i18n("learning.weekly-window-prev"),
            TextValue::i18n("learning.weekly-window-7"),
          )
          empty=empty
        />
        <ModernTrendLegend items=legend />
        <div class="md-weekly-summary">
          <span>
            <b>{move || t("learning.weekly-window-7")}</b>
            " "
            {move || t("learning.new").trim().to_owned()}
            " "
            <span class="md-mono">{week_new}</span>
            " · "
            {move || t("learning.reviews").trim().to_owned()}
            " "
            <span class="md-mono">{week_review}</span>
            " · "
            {move || t("learning.share-of-new-questions").trim().to_owned()}
            " "
            <span class="md-mono">
              {new_percent.map_or_else(|| "—".to_owned(), |p| format!("{p:.0}%"))}
            </span>
          </span>
          <span>
            <b>{move || t("learning.weekly-window-14")}</b>
            " "
            {move || tp("learning.weekly-active", active_days, &[&active_days.to_string()])}
            " · "
            {peak
              .clone()
              .map(|(date, total)| {
                view! {
                  <span>
                    {move || {
                      tp(
                        "learning.weekly-peak",
                        total,
                        &[&date, &total.to_string()],
                      )
                    }}
                  </span>
                }
              })}
            " · "
            {move || tp("learning.weekly-mean", mean, &[&decimal(mean, 1)])}
          </span>
        </div>
      </div>
    </ModernPanel>
  }
}
