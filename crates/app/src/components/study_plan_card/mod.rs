//! 备考计划：设定考试日期与类别，按剩余题量、待复习错题与临考阶段给出今日任务。

mod history_bars;
mod history_meta;
mod phase_headline;
mod task_copy;
mod task_row;
mod unseen;

use history_bars::history_bars;
pub(crate) use history_meta::bar_tooltip;
pub(crate) use phase_headline::phase_headline;
pub(crate) use task_copy::{ReviewDetail, task_copy};
use task_row::task_row;
pub(crate) use unseen::{UnseenState, watch_unseen};

use ham_web_core::Bank;
use ham_web_core::study_plan::{DailyGoal, StudyPlan, daily_goal_with, today_tasks};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf, tp};
use crate::ui::{
  CARD_HEADER, Chip, ChipGroup, DatePicker, Field, TimePicker, card_class, card_content_class,
  card_title_class,
};
use crate::util::{local_today, now_ms};
use crate::{exam_history, study};

#[component]
pub fn StudyPlanCard(
  /// 显示考试日期 / 类别设置与近 14 天统计（学习进度页）；否则只在已设定计划时显示今日任务（首页）。
  #[prop(optional)]
  editable: bool,
) -> impl IntoView {
  let stats = StoredValue::new(study::load_stats());
  let plan = RwSignal::new(study::load_plan());
  let today = local_today();
  let bank = Memo::new(move |_| plan.with(|p| stats.with_value(|s| p.effective_bank(s))));
  let unseen = RwSignal::new(UnseenState::Pending);
  watch_unseen(bank, stats, unseen);

  let update = move |f: &dyn Fn(&mut StudyPlan)| {
    plan.update(|p| f(p));
    study::save_plan(&plan.get_untracked());
  };

  let today_for_goal = today.clone();
  let goal = Memo::new(move |_| {
    let days = plan.with(|p| p.days_left(&today_for_goal))?;
    let unseen_n = match unseen.get() {
      UnseenState::Ready(n) => Some(n),
      _ => None,
    };
    let due = if days >= 0 && (days == 0 || unseen_n.is_some()) {
      let b = bank.get();
      study::load_book().due_in_bank(b, now_ms())
    } else {
      0
    };
    let new_today = study::load_daily().on(&today_for_goal).new as usize;
    daily_goal_with(days, unseen_n, new_today, due)
  });

  let today_for_tasks = today.clone();
  let tasks = move || {
    let g: DailyGoal = goal.get()?;
    let unseen_n = match unseen.get() {
      UnseenState::Ready(n) => n,
      _ => 0,
    };
    let b = bank.get();
    let today = &today_for_tasks;
    let log = study::load_daily().on(today);
    let headline = phase_headline(&g, b);
    let exam_today = exam_history::taken_on(&exam_history::load(), b, today);
    let rows = today_tasks(&g, b, log.new as usize, unseen_n, exam_today)
      .into_iter()
      .map(|task| {
        let copy = task_copy(task, ReviewDetail::Shared);
        task_row(copy.done, copy.title, copy.detail, copy.href, copy.action)
      })
      .collect_view();
    Some(view! {
      <div class="space-y-1">
        <div class="text-sm">{headline}</div>
        <div class="text-xs text-muted-foreground">{tp("common.answered-questions-today-of", log.answered, &[&log.answered.to_string(), &log.new.to_string()])}</div>
        <ul class="divide-y">{rows}</ul>
      </div>
    })
  };

  let today_for_plan = today.clone();
  let has_plan = move || plan.with(|p| p.days_left(&today_for_plan).is_some());
  // 组件体里的一次性判断：只决定「只读且没有有效计划时不渲染」，不订阅。
  if !editable && plan.with_untracked(|p| p.days_left(&today).is_none()) {
    return ().into_any();
  }

  // 正文只写一份，按场景套不同的外壳：
  // - 首页（只读摘要）：和其它首页卡片一样用 `SectionCard`（L1 平卡 + 像素标题栏）；
  // - 学习进度页（可编辑）：它就是这一页的主角，保持窗口级（`card_class`，L2）。
  let body = view! {
    {editable.then(|| view! {
      // 标签统一走 `Field`（`<label for>` ↔ 控件 `id` 配对）：以前这里用裸 `<label>` 包住整个
      // 选择器，点标签文字会把点击转发给面板里的第一个可聚焦元素 —— 意外开面板。
      <div class="flex flex-wrap items-end gap-4">
        <Field
          label=Signal::derive(move || t("common.exam-date"))
          r#for="plan-date"
          class="w-44"
        >
          <DatePicker
            id="plan-date"
            value=Signal::derive(move || plan.with(|p| p.target_date.clone()))
            on_change=Callback::new(move |v: String| update(&|p| p.target_date = v.clone()))
            class="w-full"
          />
        </Field>
        <div class="flex flex-col gap-1.5">
          <span class="text-xs text-muted-foreground">{move || t("common.target-class")}</span>
          <ChipGroup
            value=Signal::derive(move || bank.get().as_str().to_string())
            on_change=Callback::new(move |v: String| {
              if let Ok(b) = v.parse::<Bank>() {
                update(&|p| p.bank = Some(b));
              }
            })
            aria_label=Signal::derive(move || t("common.target-class"))
          >
            {Bank::ALL
              .into_iter()
              .map(|b| {
                let label = view! { {move || tf("learning.class", &[&b.to_string()])} }.into_any();
                view! { <Chip value=b.as_str().to_string()>{label}</Chip> }
              })
              .collect_view()}
          </ChipGroup>
        </div>
        <Field
          label=Signal::derive(move || t("settings.daily-reminder-time"))
          r#for="plan-reminder"
          class="w-32"
        >
          <TimePicker
            id="plan-reminder"
            value=Signal::derive(move || plan.with(|p| p.reminder_time.clone()))
            on_change=Callback::new(move |v: String| update(&|p| p.reminder_time = v.clone()))
            class="w-full"
          />
        </Field>
      </div>
    })}
    {move || {
      if !has_plan() {
        return view! {
          <p class="text-sm text-muted-foreground">
            {move || t("common.once-you-set-an")}
          </p>
        }
        .into_any();
      }
      if let Some(v) = tasks() {
        return v.into_any();
      }
      match unseen.get() {
        UnseenState::Failed => view! {
          <p class="text-sm text-muted-foreground">{move || t("learning.bank-load-failed")}</p>
        }
        .into_any(),
        UnseenState::Pending | UnseenState::Ready(_) => view! {
          <p class="text-sm text-muted-foreground">{move || t("exam.loading-questions-u-2026")}</p>
        }
        .into_any(),
      }
    }}
    {editable.then(|| history_bars(&today))}
  };

  if editable {
    view! {
      <section id="plan" data-slot="card" class=card_class("scroll-mt-24")>
        <div data-slot="card-header" class=CARD_HEADER>
          <h2 data-slot="card-title" class=card_title_class("flex items-center justify-between gap-2")>
            <span>{move || t("common.study-plan")}</span>
          </h2>
        </div>
        <div data-slot="card-content" class=card_content_class("space-y-4")>{body}</div>
      </section>
    }
    .into_any()
  } else {
    view! {
      <SectionCard
        id="plan"
        class="scroll-mt-24"
        title=Signal::derive(move || t("common.study-plan"))
        meta=ViewFn::from(move || {
          view! {
            <a href="/progress#plan" class="hover:text-foreground">
              {move || t("common.adjust")}
            </a>
          }
        })
      >
        <div class="space-y-4 p-4">{body}</div>
      </SectionCard>
    }
    .into_any()
  }
}
