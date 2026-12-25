//! 未来 14 天复习日历（C）：范围 meta、总量 / 峰值 / 模拟考天数汇总、
//! 14 行固定三列排班与口径脚注。
//!
//! 14 行始终在一次快照的 `due_timeline` 上叠加计划（2 秒轮询会重算考试日 /
//! 倒计时 / 模拟考窗口）；今天那一行有底色与左轨，考试日、模拟考窗口、考后各有
//! 对应文字标签。整块没有筛选、详情或点击行为。

use ham_web_core::study_plan::{DayWindow, day_number, format_day, mock_exam_days};
use leptos::prelude::*;

use crate::i18n::{t, tf, tp_around};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle};
use crate::ui::TextValue;
use crate::ui::intl::date_iso;

use super::roster_row::RosterRow;

const DAYS: usize = 14;

#[component]
pub(super) fn RosterPanel(
  timeline: Vec<usize>,
  checked: Vec<bool>,
  today: String,
  target_n: Memo<Option<i64>>,
  days_left: Memo<Option<i64>>,
) -> impl IntoView {
  let today_n = day_number(&today).unwrap_or(0);
  let first_day = format_day(today_n);
  let last_day = format_day(today_n + (DAYS - 1) as i64);
  let total: usize = timeline.iter().sum();
  let peak: usize = timeline.iter().copied().max().unwrap_or(0);

  let meta = {
    let (first_day, last_day) = (first_day.clone(), last_day.clone());
    TextValue::from(Signal::derive(move || {
      if days_left.get().is_some() {
        format!(
          "{} → {} · {} · {}",
          date_iso(&first_day),
          date_iso(&last_day),
          t("learning.history-include-today"),
          t("radio.all-banks")
        )
      } else {
        t("learning.roster-meta-no-plan")
      }
    }))
  };

  let mock_days = move || mock_exam_days(target_n.get(), today_n, DAYS);

  let outside = move || {
    let d = days_left.get()?;
    // 已过（d < 0）不是「窗口外」：考后行已统一标「已过」，只给未来且超出 14 天的考试补提示。
    if d < DAYS as i64 {
      return None;
    }
    let target = target_n.get()?;
    Some(tf(
      "learning.roster-exam-outside",
      &[&date_iso(&format_day(target))],
    ))
  };

  let summary = move || {
    let plan_days = days_left.get();
    let has_plan = plan_days.is_some();
    let mut items: Vec<AnyView> = Vec::new();
    if total == 0 {
      items.push(view! { <span>{t("learning.roster-summary-none")}</span> }.into_any());
    } else {
      let (before, after) = tp_around("learning.roster-summary-total", total);
      items.push(view! { <span>{before}<b class="md-mono">{total}</b>{after}</span> }.into_any());
      if has_plan {
        let (before, after) = tp_around("learning.roster-summary-peak", peak);
        items.push(view! { <span>{before}<b class="md-mono">{peak}</b>{after}</span> }.into_any());
        // 考试已过时不再显示「0 天建议模拟考」。
        if plan_days.is_some_and(|d| d >= 0) {
          let count = mock_days();
          let (before, after) = tp_around("learning.roster-summary-mock", count);
          items
            .push(view! { <span>{before}<b class="md-mono">{count}</b>{after}</span> }.into_any());
        }
      }
    }
    let outside_view =
      outside().map(|text| view! { <p class="md-scal-outside">{text}</p> }.into_any());
    view! {
      <div class="md-scal-summary">
        {items.into_iter().collect_view()}
        {outside_view}
      </div>
    }
  };

  let rows = move || {
    let target = target_n.get();
    (0..DAYS)
      .map(|i| {
        let day_n = today_n + i as i64;
        let day = format_day(day_n);
        let window = DayWindow::at(target, day_n);
        let due = timeline.get(i).copied().unwrap_or(0);
        let is_checked = checked.get(i).copied().unwrap_or(false);
        view! {
          <RosterRow
            day=day
            day_n=day_n
            is_today={i == 0}
            is_exam=window.is_exam
            is_over=window.is_over
            is_mock=window.is_mock
            checked=is_checked
            due=due
            peak=peak
            days_left=window.days_left
          />
        }
      })
      .collect_view()
  };

  view! {
    <ModernPanel
      title=TextValue::i18n("learning.next-14-days-review")
      meta=meta
      flush=true
      class="md-scal-roster-panel"
    >
      {summary}
      <ul class="md-scal-roster" aria-label=move || t("learning.next-14-days-review")>
        {rows}
      </ul>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("learning.roster-note")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
