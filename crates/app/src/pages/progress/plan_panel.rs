//! 学习计划：考试日期 / 提醒 / 报考类别 + 今日任务 + 最近 14 天作答。
//!
//! 与像素风 `StudyPlanCard` 的数据口径一致（`learning-plan` + `daily_goal` + `study-daily`），
//! 只是按设计板换成「读数行 + 任务表 + 按钮 + 14 日柱」的版式。

use ham_web_core::Bank;
use ham_web_core::study_plan::{PLAN_RECENT_DAYS, Phase, StudyPlan, daily_goal};
use leptos::prelude::*;

use super::model::{Coverage, Loaded};
use crate::components::common::{ErrorState, SectionCard};
use crate::i18n::{t, tf};
use crate::kit_modern::{DistBar, ModernDistBars, ModernPanelBody};
use crate::ui::{
  Badge, BadgeTone, ButtonLink, Chip, ChipGroup, ControlSize, DatePicker, Field, Size, Table,
  TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow, TimePicker, Variant,
};
use crate::{exam_history, study};

/// 学习计划面板。`today` 是 `YYYY-MM-DD`；「未做题数」复用页面共享的覆盖率，不再自己加载题库。
///
/// 取数口径与像素风 `StudyPlanCard` 一致：备考类别走 `StudyPlan::effective_bank`，
/// 待复习只数**所选题库**的错题（`MistakeBook::due_in_bank`），今天考没考走 `exam_history::taken_on`。
#[component]
pub(super) fn PlanPanel(loaded: Loaded, coverage: Coverage, today: String) -> impl IntoView {
  let plan = RwSignal::new(study::load_plan());
  let stats = loaded.stats.clone();
  let bank = Memo::new(move |_| plan.with(|p| p.effective_bank(&stats)));
  let unseen = Memo::new(move |_| coverage.unseen(bank.get()));

  let update = move |f: &dyn Fn(&mut StudyPlan)| {
    plan.update(|p| f(p));
    study::save_plan(&plan.get_untracked());
  };

  let goal = {
    let (loaded, today) = (loaded.clone(), today.clone());
    Memo::new(move |_| {
      let days = plan.with(|p| p.days_left(&today))?;
      let new_today = loaded.daily.on(&today).new as usize;
      Some(daily_goal(
        days,
        unseen.get()?,
        new_today,
        loaded.due_in(bank.get()),
      ))
    })
  };
  let exam_today = {
    let (records, today) = (loaded.exam_records.clone(), today.clone());
    Memo::new(move |_| exam_history::taken_on(&records, bank.get(), &today))
  };
  let days_left = {
    let today = today.clone();
    Memo::new(move |_| plan.with(|p| p.days_left(&today)))
  };
  // 以「剩余天数算得出来」为准：存档里的日期无法解析时按没设计划处理，不会停在「加载中」。
  let has_plan = move || days_left.get().is_some();

  // 最近 `PLAN_RECENT_DAYS` 天作答（含 0 题的日子），柱高按最大值归一。
  let bars = {
    let counts: Vec<u32> = loaded
      .daily
      .recent(&today, PLAN_RECENT_DAYS)
      .into_iter()
      .map(|(_, t)| t.answered)
      .collect();
    let max = counts.iter().copied().max().unwrap_or(0).max(1);
    let total: u32 = counts.iter().sum();
    let bars: Vec<DistBar> = counts
      .into_iter()
      .map(|n| DistBar {
        value: Signal::derive(move || f64::from(n) / f64::from(max) * 100.0),
        label: None,
        value_text: None,
      })
      .collect();
    // 柱集合是静态数据：整体 `stored`，视图每次渲染不再克隆 14 个 `DistBar`。
    (Signal::stored(bars), total)
  };

  let setup = view! {
    <div class="flex flex-wrap items-end gap-3">
      <Field
        label=Signal::derive(move || t("common.exam-date"))
        r#for="plan-date"
        class="w-44"
      >
        <DatePicker
          id="plan-date"
          size=ControlSize::Sm
          value=Signal::derive(move || plan.with(|p| p.target_date.clone()))
          on_change=Callback::new(move |v: String| update(&|p: &mut StudyPlan| p.target_date = v.clone()))
        />
      </Field>
      <div class="flex flex-col gap-1.5">
        <span class="md-label">{move || t("common.target-class")}</span>
        <div class="flex flex-wrap items-center gap-2">
          <ChipGroup
            value=Signal::derive(move || bank.get().as_str().to_owned())
            on_change=Callback::new(move |v: String| {
              if let Ok(b) = v.parse::<Bank>() {
                update(&|p: &mut StudyPlan| p.bank = Some(b));
              }
            })
            aria_label=Signal::derive(move || t("common.target-class"))
          >
            {Bank::ALL
              .into_iter()
              .map(|b| {
                view! {
                  <Chip value=b.as_str().to_owned()>
                    {move || tf("learning.class", &[&b.to_string()])}
                  </Chip>
                }
              })
              .collect_view()}
          </ChipGroup>
          {move || {
            days_left
              .get()
              .filter(|d| *d >= 0)
              .map(|d| {
                view! {
                  <Badge tone=BadgeTone::Accent>
                    {move || tf("learning.days-to-exam", &[&d.to_string()])}
                  </Badge>
                }
              })
          }}
        </div>
      </div>
      <Field
        label=Signal::derive(move || t("settings.daily-reminder-time"))
        r#for="plan-reminder"
        class="w-48"
      >
        <TimePicker
          id="plan-reminder"
          size=ControlSize::Sm
          value=Signal::derive(move || plan.with(|p| p.reminder_time.clone()))
          on_change=Callback::new(move |v: String| update(&|p: &mut StudyPlan| p.reminder_time = v.clone()))
        />
      </Field>
    </div>
  };

  let daily = loaded.daily.clone();
  let tasks = move || {
    let b = bank.get();
    let Some(g) = goal.get() else {
      // 没有结果有两种原因：还在加载，或者这个题库确实没加载出来（别让它永远显示「加载中」）。
      if coverage.failed_for(b) {
        return view! {
          <ErrorState
            title=Signal::derive(move || t("progress.coverage-failed"))
            on_retry=Callback::new(move |()| coverage.reload())
          />
        }
        .into_any();
      }
      return view! {
        <p class="md-muted md-sm">{move || t("exam.loading-questions-u-2026")}</p>
      }
      .into_any();
    };
    let unseen_n = unseen.get().unwrap_or(0);
    let done_new = daily.on(&today).new as usize;
    let mut rows: Vec<(String, String, String)> = Vec::new();
    if g.new_target > 0 {
      rows.push((
        t("progress.plan-new"),
        format!("{} / {}", done_new.min(g.new_target), g.new_target),
        tf(
          "common.questions-left-unseen-in",
          &[&b.to_string(), &unseen_n.to_string()],
        ),
      ));
    }
    if g.phase != Phase::Over {
      rows.push((
        t("exam.review-mistakes"),
        "—".to_owned(),
        tf("progress.plan-due", &[&g.review.to_string()]),
      ));
    }
    if g.mock_exam {
      rows.push((
        tf("exam.class-exam-title", &[&b.to_string()]),
        if exam_today.get() {
          "1 / 1".to_owned()
        } else {
          "0 / 1".to_owned()
        },
        t("common.one-mock-exam-a"),
      ));
    }
    let table = view! {
      <Table
        aria_label=crate::ui::TextValue::i18n("progress.plan-col-task")
        density=TableDensity::Compact
      >
        <TableHead>
          <TableRow>
            <TableHeader>{move || t("progress.plan-col-task")}</TableHeader>
            <TableHeader>{move || t("exam.progress")}</TableHeader>
            <TableHeader>{move || t("radio.notes")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows
            .into_iter()
            .map(|(task, progress, detail)| {
              view! {
                <TableRow>
                  <TableHeader scope="row">{task}</TableHeader>
                  <TableCell numeric=true>{progress}</TableCell>
                  <TableCell class="md-muted">{detail}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
    }
    .into_any();
    view! {
      <div class="flex flex-col gap-2.5">
        {table}
        <div class="flex flex-wrap gap-2">
          <ButtonLink
            href=format!("/practice?bank={b}&unseen=1")
            variant=Variant::Outline
            size=Size::Sm
          >
            {move || t("progress.plan-go-practice")}
          </ButtonLink>
          <ButtonLink
            href=format!("/mistakes?review=1&bank={b}")
            variant=Variant::Outline
            size=Size::Sm
          >
            {move || t("common.review")}
          </ButtonLink>
          <ButtonLink
            href=format!("/exam?bank={b}")
            variant=Variant::Outline
            size=Size::Sm
          >
            {move || t("progress.plan-go-exam")}
          </ButtonLink>
        </div>
      </div>
    }
    .into_any()
  };

  view! {
    <SectionCard
      title=Signal::derive(move || t("progress.plan-panel"))
      meta=ViewFn::from(move || t("progress.plan-kicker"))
    >
      <ModernPanelBody stack=true>
        {setup}
        {move || {
          if has_plan() {
            tasks()
          } else {
            view! {
              <p class="md-muted md-sm">{move || t("common.once-you-set-an")}</p>
            }
              .into_any()
          }
        }}
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="md-label">{move || tf("progress.plan-recent", &[&PLAN_RECENT_DAYS.to_string()])}</span>
            <span class="md-muted md-sm">
              {move || tf("common.questions-total", &[&bars.1.to_string()])}
            </span>
          </div>
          {if bars.1 > 0 {
            view! { <ModernDistBars bars=bars.0 /> }.into_any()
          } else {
            view! {
              <p class="md-muted md-sm">{move || tf("progress.plan-empty", &[&PLAN_RECENT_DAYS.to_string()])}</p>
            }
              .into_any()
          }}
        </div>
        <p class="md-muted md-sm">{move || t("progress.plan-note")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
