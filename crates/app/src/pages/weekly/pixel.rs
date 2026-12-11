//! 学习周报（像素风）：保留原来的「五张统计卡 + 趋势 + 薄弱 + 模拟考」版式。
//!
//! 只换数据来源：窗口求和、连续打卡与趋势都来自共享的
//! [`WeeklyReport`](ham_web_core::weekly_report::WeeklyReport)，布局与像素风格类名不动。

use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::i18n::{t, tf, tp};
use crate::ui::intl::decimal;
use crate::ui::{Button, Size, Tooltip, Variant};

use super::WeeklyData;
use super::share::WeeklyShare;

/// 像素风周报页。
#[component]
pub(super) fn PixelWeekly(data: WeeklyData, actions: WeeklyShare) -> impl IntoView {
  let WeeklyData {
    report,
    weakest,
    main_bank,
    mistakes,
    exams,
    ..
  } = data;

  let week_answered = report.week_answered;
  let week_new = report.week_new;
  let week_review = report.week_review();
  let streak = report.streak;
  let week_duration_ms = report.week_duration_ms;
  let week_duration_text = move || {
    if week_duration_ms >= 3_600_000 {
      tf(
        "learning.hours",
        &[&decimal(week_duration_ms as f64 / 3_600_000.0, 1)],
      )
    } else {
      tf(
        "radio.min",
        &[&decimal(week_duration_ms as f64 / 60_000.0, 0)],
      )
    }
  };

  let new_pct = report.new_percent();

  // 趋势图数据（owned，供 view 闭包消费）。
  let max_day = report.max_day.max(1);
  let trend: Vec<(String, u32, u32)> = report
    .days
    .iter()
    .map(|d| (d.date.clone(), d.answered, d.new))
    .collect();

  let has_exams = !exams.is_empty();
  let exam_rows = move || {
    exams
      .iter()
      .map(|r| {
        let bank = r.bank.clone();
        let passed = r.is_pass();
        view! {
          <div class="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span class="w-8 shrink-0 font-mono text-xs text-muted-foreground">{bank}</span>
            <span class="tabular-nums text-muted-foreground">{r.correct} " / " {r.total}</span>
            <span class=if passed {
              "ml-auto text-xs text-win-text"
            } else {
              "ml-auto text-xs text-hp-text"
            }>
              {if passed { t("exam.passed") } else { t("exam.not-passed") }}
            </span>
          </div>
        }
      })
      .collect_view()
  };

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.weekly-report")
        subtitle=move || t("learning.two-week-answering-trend")
        actions=ViewFn::from(move || {
          view! {
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| actions.download.run(()))
            >
              {move || t("learning.download-card")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| actions.copy.run(()))
            >
              {move || t("learning.copy-image")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| actions.system.run(()))
            >
              {move || t("learning.system-share")}
            </Button>
            <a href="/progress" class=format!("{} {}", crate::kit::link_class(), "text-xs")>
              {move || t("learning.progress")}
            </a>
          }
        })
      />

      <PageContainer class="space-y-4">
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div class=crate::kit::card_class_with("p-4 text-center") data-kpi="answered">
            <div class=crate::kit::stat_class() data-readout-value>{week_answered}</div>
            <div class="mt-1 text-xs text-muted-foreground">
              {move || t("exam.answered-last-7-days")}
            </div>
          </div>
          <div class=crate::kit::card_class_with("p-4 text-center") data-kpi="new">
            <div class=crate::kit::stat_class() data-readout-value>{week_new}</div>
            <div class="mt-1 text-xs text-muted-foreground">
              {move || t("exam.new-questions-last-7-days")}
            </div>
          </div>
          <div class=crate::kit::card_class_with("p-4 text-center") data-kpi="streak">
            <div class=crate::kit::stat_class() data-readout-value>{streak}</div>
            <div class="mt-1 text-xs text-muted-foreground">{move || t("learning.day-streak")}</div>
          </div>
          <div class=crate::kit::card_class_with("p-4 text-center") data-kpi="mistakes">
            <div class=crate::kit::stat_class() data-readout-value>{mistakes}</div>
            <div class="mt-1 text-xs text-muted-foreground">
              {move || t("exam.current-mistakes")}
            </div>
          </div>
          <div class=crate::kit::card_class_with("p-4 text-center") data-kpi="duration">
            <div class=crate::kit::stat_class() data-readout-value>{week_duration_text}</div>
            <div class="mt-1 text-xs text-muted-foreground">
              {move || t("learning.study-time-last-7-days")}
            </div>
          </div>
        </div>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>
            {move || t("learning.answering-trend-over-the")}
          </h2>
          <div class="p-4">
            <div class="flex h-28 items-end gap-1">
              {move || {
                trend
                  .clone()
                  .into_iter()
                  .map(|(day, answered, new)| {
                    let h = (answered as f64 / max_day as f64 * 100.0)
                      .max(if answered > 0 { 4.0 } else { 0.0 });
                    let label = day.get(8..).unwrap_or(&day).to_owned();
                    let tip = Signal::derive(move || {
                      tp(
                        "common.questions-new",
                        answered,
                        &[&(day).to_string(), &(answered).to_string(), &(new).to_string()],
                      )
                    });
                    view! {
                      // 列要撑满整条轨道（`h-full`）：柱的百分比高度必须有**确定高度**的包含块。
                      <Tooltip
                        class="group flex h-full min-w-0 flex-1 flex-col items-center gap-1"
                        label=tip
                      >
                        <div class="flex w-full min-h-0 flex-1 items-end">
                          <div
                            class="w-full bg-primary/70 outline-none transition group-hover:bg-primary focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-ring"
                            style=format!("height: {h}%")
                            tabindex="0"
                            role="img"
                            aria-label=move || tip.get()
                          ></div>
                        </div>
                        <span class="shrink-0 text-xs text-muted-foreground">{label}</span>
                      </Tooltip>
                    }
                  })
                  .collect_view()
              }}
            </div>
            <div class="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span>
                {move || t("learning.new")}
                <span class="text-foreground tabular-nums">{week_new}</span>
              </span>
              <span>
                {move || t("learning.reviews")}
                <span class="text-foreground tabular-nums">{week_review}</span>
              </span>
              <span class="ml-auto tabular-nums">
                {move || t("learning.share-of-new-questions")}
                {new_pct.map_or_else(|| "—".to_owned(), |p| format!("{p:.0}%"))}
              </span>
            </div>
          </div>
        </section>

        {weakest.map(|w| {
          let super::Weakest {
            key,
            name,
            rate,
            answered,
          } = w;
          let href = match main_bank {
            Some(b) => format!("/practice?bank={b}&topic={key}"),
            None => format!("/practice?topic={key}"),
          };
          view! {
            <section class=crate::kit::card_class()>
              <h2 class=crate::kit::card_title_class()>
                {move || t("exam.weakest-category")}
              </h2>
              <div class="flex items-center gap-3 p-4">
                <div class="min-w-0 flex-1">
                  <div class="text-sm">{move || t(&name)}</div>
                  <div class="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    {move || {
                      tp(
                        "common.questions-answered-accuracy",
                        answered,
                        &[&answered.to_string(), &format!("{rate:.0}")],
                      )
                    }}
                  </div>
                </div>
                <a href=href class="border px-3 py-1.5 text-xs transition-colors hover:bg-accent">
                  {move || t("learning.focused-practice")}
                </a>
              </div>
            </section>
          }
        })}

        {if has_exams {
          view! {
            <section class=crate::kit::card_class()>
              <h2 class=crate::kit::card_title_class()>
                {move || t("learning.recent-mock-exams")}
              </h2>
              <div class="divide-y">{exam_rows}</div>
            </section>
          }
            .into_any()
        } else {
          view! { <div></div> }.into_any()
        }}

        <p class="text-xs text-muted-foreground">{move || t("learning.data-comes-from-local")}</p>
      </PageContainer>
    </div>
  }
}
