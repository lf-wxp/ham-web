//! 今日任务（B）：阶段句 + 今日作答 + 四条任务（新题 / 复习 / 模拟考 / 必背）。
//!
//! 任务顺序、链接、完成判定与 `StudyPlanCard` 共用 `today_tasks`；文案走
//! `task_copy`（复习详情用本页的类别口径）。未设日期给本页空态句；
//! 题库加载失败显示明确失败文案，不再假「加载中」。已过 / 考试当天不等待题库。

use ham_web_core::Bank;
use ham_web_core::study_plan::{DailyGoal, today_tasks};
use leptos::prelude::*;

use crate::components::study_plan_card::{ReviewDetail, UnseenState, phase_headline, task_copy};
use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernPanel, ModernTaskRow};
use crate::ui::TextValue;

#[component]
pub(super) fn TodayPanel(
  bank: Memo<Bank>,
  days_left: Memo<Option<i64>>,
  goal: Memo<Option<DailyGoal>>,
  unseen: RwSignal<UnseenState>,
  today_answered: u32,
  today_new: u32,
  exam_today: Memo<bool>,
) -> impl IntoView {
  let meta = TextValue::from(Signal::derive(move || {
    tf("learning.class", &[&bank.get().to_string()])
  }));

  let body = move || {
    let b = bank.get();
    if days_left.get().is_none() {
      return view! {
        <p class="md-scal-empty-hint">{move || t("learning.plan-empty-body")}</p>
      }
      .into_any();
    }
    // 已过 / 考试当天的 goal 不依赖 unseen，优先渲染，不被题库加载状态挡住。
    let Some(g) = goal.get() else {
      return match unseen.get() {
        UnseenState::Failed => view! {
          <p class="md-scal-empty-hint">{move || t("learning.bank-load-failed")}</p>
        }
        .into_any(),
        UnseenState::Pending | UnseenState::Ready(_) => view! {
          <p class="md-scal-empty-hint">{move || t("exam.loading-questions-u-2026")}</p>
        }
        .into_any(),
      };
    };
    let unseen_n = match unseen.get() {
      UnseenState::Ready(n) => n,
      _ => 0,
    };
    let headline = phase_headline(&g, b);
    let scope = tp(
      "learning.today-scope",
      today_answered,
      &[&today_answered.to_string(), &today_new.to_string()],
    );
    let rows: Vec<AnyView> = today_tasks(&g, b, today_new as usize, unseen_n, exam_today.get())
      .into_iter()
      .map(|task| {
        let copy = task_copy(task, ReviewDetail::ClassScoped);
        view! {
          <ModernTaskRow
            done=copy.done
            title=copy.title
            detail=copy.detail
            href=copy.href
            action=copy.action
          />
        }
        .into_any()
      })
      .collect();
    view! {
      <div class="md-scal-today">
        <div class="md-scal-today-lead">
          <span class="md-scal-today-headline">{headline}</span>
          <span class="md-scal-today-sub">{scope}</span>
        </div>
        {(!rows.is_empty())
          .then(|| {
            view! {
              <ul class="md-task-list">{rows.into_iter().collect_view()}</ul>
            }
          })}
      </div>
    }
    .into_any()
  };

  view! {
    <ModernPanel title=TextValue::i18n("progress.plan-col-task") meta=meta>
      {body}
    </ModernPanel>
  }
}
