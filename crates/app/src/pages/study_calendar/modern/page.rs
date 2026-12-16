//! 现代风备考日历页：数据在这里读一次，下面把四块编排成 8/4 两栏排班台。
//!
//! 数据口径与像素风一致：
//! - `learning-plan` 每 2 秒轮询同步；改设置立即 `study::save_plan`；
//! - `study-daily`、`mistake-book` 时间轴与 `exam-history` 是页面进入时的快照；
//! - `unseen` 随计划题库异步加载（与 `StudyPlanCard` 共用 `watch_unseen`）。

use ham_web_core::Bank;
use ham_web_core::study_plan::{StudyPlan, daily_goal_with, day_number, format_day};
use leptos::prelude::*;

use crate::components::study_plan_card::{UnseenState, watch_unseen};
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::util::{local_today, now_ms};
use crate::{exam_history, study};

use super::history_panel::HistoryPanel;
use super::plan_panel::PlanPanel;
use super::poll_plan;
use super::roster_panel::RosterPanel;
use super::today_panel::TodayPanel;

const DAYS: usize = 14;

#[component]
pub(crate) fn ModernStudyCalendar() -> impl IntoView {
  let today = local_today();
  let daily = study::load_daily();
  let timeline = study::load_book().due_timeline(now_ms(), DAYS);
  let exam_records = exam_history::load();
  let stats = StoredValue::new(study::load_stats());

  let plan = RwSignal::new(study::load_plan());
  // 计划在页内改完即写回；这里每 2 秒读回一次以跟跨页 / 跨标签的改动。
  poll_plan(plan);

  let bank = Memo::new(move |_| plan.with(|p| stats.with_value(|s| p.effective_bank(s))));

  let unseen = RwSignal::new(UnseenState::Pending);
  watch_unseen(bank, stats, unseen);

  let today_for_days = today.clone();
  let days_left = Memo::new(move |_| plan.with(|p| p.days_left(&today_for_days)));
  let target_n = Memo::new(move |_| plan.with(|p| day_number(&p.target_date)));
  let today_tally = daily.on(&today);
  let new_today = today_tally.new as usize;
  // 错题本是页面进入时的快照：按题库缓存 due_in_bank，改日期 / 提醒时不再重复扫描。
  let due_cache = StoredValue::new(None::<(Bank, usize)>);
  let due_for_bank = move |b: Bank| -> usize {
    let mut due = 0;
    due_cache.update_value(|cache| {
      if let Some((cached_bank, cached_due)) = *cache
        && cached_bank == b
      {
        due = cached_due;
        return;
      }
      let fresh = study::load_book().due_in_bank(b, now_ms());
      *cache = Some((b, fresh));
      due = fresh;
    });
    due
  };
  let goal = Memo::new(move |_| {
    let days = days_left.get()?;
    let unseen_opt = match unseen.get() {
      UnseenState::Ready(n) => Some(n),
      _ => None,
    };
    let due = if days == 0 || (days > 0 && unseen_opt.is_some()) {
      due_for_bank(bank.get())
    } else {
      0
    };
    daily_goal_with(days, unseen_opt, new_today, due)
  });
  let exam_today = {
    let records = exam_records.clone();
    let today = today.clone();
    Memo::new(move |_| exam_history::taken_on(&records, bank.get(), &today))
  };
  let on_change = Callback::new(move |next: StudyPlan| {
    plan.set(next.clone());
    study::save_plan(&next);
  });

  let today_n = day_number(&today).unwrap_or(0);
  let checked: Vec<bool> = (0..DAYS)
    .map(|i| daily.on(&format_day(today_n + i as i64)).answered > 0)
    .collect();
  let recent = daily.recent(&today, 14);

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          title=Signal::derive(move || t("learning.study-calendar"))
          subtitle=Signal::derive(move || t("learning.the-next-14-days"))
        />
        <div class="md-scal">
          <PlanPanel plan bank days_left goal on_change />
          <div class="md-scal-main">
            <RosterPanel timeline checked today target_n days_left />
            <div class="md-scal-side">
              <TodayPanel
                bank
                days_left
                goal
                unseen
                today_answered=today_tally.answered
                today_new=today_tally.new
                exam_today
              />
              <HistoryPanel recent />
            </div>
          </div>
        </div>
      </div>
    </div>
  }
}
