//! 现代风周报页：页头 → 读数带 → 趋势 / 薄弱 → 模拟考 / 分享 → 注脚。
//!
//! 数据在父模块读一次，这里只编排版式；页面没有筛选、详情页、写操作与网络请求，
//! 也不包 `Deferred`（首屏就是读数带与趋势，模拟考 / 分享只有 5 行 / 3 个按钮）。

use ham_web_core::weekly_report::{TREND_DAYS, WEEK_DAYS};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::TextValue;

use super::exams_panel::WeeklyExams;
use super::head::WeeklyHead;
use super::kpi::WeeklyKpi;
use super::share_panel::WeeklySharePanel;
use super::trend_panel::WeeklyTrend;
use super::weakest_panel::WeeklyWeakest;
use super::{WeeklyData, WeeklyShare};

/// 现代风周报页。
#[component]
pub(crate) fn ModernWeekly(data: WeeklyData, actions: WeeklyShare) -> impl IntoView {
  let first = data
    .report
    .days
    .first()
    .map(|d| d.month_day().to_owned())
    .unwrap_or_default();
  let last = data
    .report
    .days
    .last()
    .map(|d| d.month_day().to_owned())
    .unwrap_or_default();
  // 读数带只覆盖最后 7 列：起始日取 `window_start()`，不能复用 14 天窗口的 `first`。
  let week_first = data
    .report
    .days
    .get(data.report.window_start())
    .map(|d| d.month_day().to_owned())
    .unwrap_or_default();
  // 页头的范围注跟 14 天趋势走；读数带写自己的 7 天窗口，两处不共用一句话。
  let head_range = {
    let (first, last) = (first.clone(), last.clone());
    TextValue::from(Signal::derive(move || {
      format!(
        "{first} → {last} · {}",
        tf("learning.weekly-rolling-days", &[&TREND_DAYS.to_string()])
      )
    }))
  };
  let kpi_range = TextValue::from(Signal::derive({
    let (week_first, last) = (week_first, last);
    move || {
      format!(
        "{week_first} → {last} · {}",
        tf("learning.weekly-rolling-days", &[&WEEK_DAYS.to_string()])
      )
    }
  }));

  let report = data.report;
  let kpi_report = report.clone();
  let trend_report = report;
  view! {
    <div class="md-root">
      <div class="md-page">
        <WeeklyHead range=head_range />
        <div class="md-weekly">
          <WeeklyKpi report=kpi_report mistakes=data.mistakes range=kpi_range />
          <div class="md-weekly-cols">
            <div class="md-weekly-col">
              <WeeklyTrend report=trend_report />
            </div>
            <div class="md-weekly-col">
              <WeeklyWeakest weakest=data.weakest main_bank=data.main_bank />
            </div>
          </div>
          <div class="md-weekly-cols">
            <div class="md-weekly-col">
              <WeeklyExams exams=data.exams />
            </div>
            <div class="md-weekly-col">
              <WeeklySharePanel actions=actions />
            </div>
          </div>
          <p class="md-weekly-foot">{move || t("learning.data-comes-from-local")}</p>
        </div>
      </div>
    </div>
  }
}
