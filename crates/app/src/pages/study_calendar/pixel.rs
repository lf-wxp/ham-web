//! 备考日历（像素风）：沿用旧的卡片布局，不随现代风重排。

use ham_web_core::study_plan::{DayWindow, day_number, format_day, weekday_index};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::components::study_plan_card::StudyPlanCard;
use crate::i18n::{t, tp};
use crate::study;
use crate::ui::intl::date_iso;
use crate::util::{local_today, now_ms};

use super::{poll_plan, weekday_key};

const DAYS: usize = 14;

#[component]
pub(super) fn PixelStudyCalendar() -> impl IntoView {
  let today = local_today();
  let plan = RwSignal::new(study::load_plan());
  poll_plan(plan);

  // 错题到期与打卡为页面进入时的快照（复习进度通常不会在本页内变化）。
  let timeline = study::load_book().due_timeline(now_ms(), DAYS);
  let daily = study::load_daily();

  let today_n = day_number(&today).unwrap_or(0);

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("learning.study-calendar")
        subtitle=move || t("learning.the-next-14-days")
      />

      <PageContainer class="space-y-4">
        <StudyPlanCard editable=true />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("learning.next-14-days-review")}</h2>
          <ul class="divide-y">
            {move || {
              // 必须包成闭包：上面每 2 秒轮询同步的 `plan` 只有在响应式上下文里读才会让日历重算，
              // 裸块只在挂载时求值一次，顶部卡片改了考试日期这里不会跟。
              let target_n = plan.with(|p| {
                p.days_left(&today)?;
                day_number(&p.target_date)
              });
              (0..DAYS)
                .map(|i| {
                  let day_n = today_n + i as i64;
                  let day = format_day(day_n);
                  let wd = weekday_key(weekday_index(day_n));
                  let due = timeline.get(i).copied().unwrap_or(0);
                  let window = DayWindow::at(target_n, day_n);
                  let days_left = window.days_left;
                  let is_exam = window.is_exam;
                  let is_over = window.is_over;
                  let mock = window.is_mock;
                  let checked = daily.on(&day).answered > 0;
                  let is_today = i == 0;
                  view! {
                    <li class=if is_exam {
                      "flex items-center gap-3 px-4 py-3 bg-primary/10"
                    } else {
                      "flex items-center gap-3 px-4 py-3"
                    }>
                      <div class="flex w-20 shrink-0 flex-col">
                        <span class=if is_today { "text-sm text-primary" } else { "text-sm" }>
                          {date_iso(&day)}
                        </span>
                        <span class="text-xs text-muted-foreground">
                          {if is_today { t("exam.today") } else { t(wd) }}
                        </span>
                      </div>
                      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        {is_exam.then(|| view! {
                          <span class="bg-primary px-2 py-0.5 text-primary-foreground">{move || t("learning.exam-day")}</span>
                        })}
                        {(!is_exam && days_left.is_some()).then(|| view! {
                          <span class="text-muted-foreground">
                            {if is_over {
                              t("learning.passed")
                            } else {
                              tp("learning.days-to-exam", days_left.unwrap_or(0), &[&days_left.unwrap_or(0).to_string()])
                            }}
                          </span>
                        })}
                        {mock.then(|| view! {
                          <span class="border px-2 py-0.5 text-gold-text">{move || t("learning.mock-exam-suggested")}</span>
                        })}
                        {checked.then(|| view! {
                          <span class="text-win-text">{move || t("learning.checked-in")}</span>
                        })}
                      </div>
                      <div class="shrink-0 text-right">
                        {if due > 0 {
                          view! {
                            <div class="text-sm text-primary tabular-nums">
                              {tp("learning.questions", due, &[&due.to_string()])}
                            </div>
                            <div class="text-xs text-muted-foreground">{move || t("learning.due-for-review")}</div>
                          }
                          .into_any()
                        } else {
                          view! {
                            <div class="text-sm text-muted-foreground">{"—"}</div>
                          }
                          .into_any()
                        }}
                      </div>
                    </li>
                  }
                })
                .collect_view()
            }}
          </ul>
          <p class="border-t px-4 py-3 text-xs text-muted-foreground">
            {move || t("learning.mock-exam-suggested-appears")}
          </p>
        </section>
      </PageContainer>
    </div>
  }
}
