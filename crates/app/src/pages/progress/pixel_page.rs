//! 学习统计（像素风）：练习 / 考试 / 错题 / 收藏 / 日志 / 打卡 / DXCC 的统计总览。
//!
//! 现代风分支在 `modern_page.rs`；两套 DOM 各自实现，页面入口只做派发。

use std::sync::Arc;

use ham_web_core::Bank;
use ham_web_core::achievements::ACHIEVEMENTS;
use ham_web_core::categories::top_pages;
use ham_web_core::category_stats::category_stats;
use ham_web_core::study_plan::HEATMAP_WEEKS;
use leptos::prelude::*;

use super::model::{self, Coverage};
use super::rate_tone;
use crate::components::common::StudyHeatmap;
use crate::components::common::{PageContainer, PageHeader};
use crate::components::study_plan_card::StudyPlanCard;
use crate::exam_history::ExamTrend;
use crate::i18n::{t, tf};
use crate::ui::{BarMeter, BarSize, Chip, ChipGroup, Progress, Stat, Tooltip, card_title_class};
use crate::util::local_today;

#[component]
pub(super) fn PixelProgressPage() -> impl IntoView {
  // 读数、统计、考试历史、成就输入与现代风同一份装载（`model.rs`），两套皮肤口径不会分叉。
  let loaded = model::load();
  let summary = loaded.summary;
  let (checkin_streak, mistakes, due, bookmarks) = (
    summary.streak,
    summary.mistakes,
    summary.due,
    summary.bookmarks,
  );
  let (log_count, grid_count) = (summary.log_count, summary.grid_count);
  let (dxcc_done, dxcc_total) = (summary.dxcc_done, summary.dxcc_total);
  let total_minutes = summary.total_minutes;
  let answered_total = summary.answered;
  // 近 `HEATMAP_WEEKS` 周的日历格：范围由 core 的 `calendar_days` 给出，与现代风同一份。
  let heatmap_days = loaded.daily.calendar_days(&local_today(), HEATMAP_WEEKS);
  // 当前查看的题库（`None` 为全部），默认作答最多的题库。
  let main_bank = loaded.main_bank;
  let bank_tab = RwSignal::new(main_bank);
  let exam_bank = RwSignal::new(main_bank.unwrap_or_default());
  let exam_records = loaded.exam_records.clone();

  // 分类正确率：按正确率升序（薄弱在前），含二级分类（P 码）下钻；口径在 core。
  let stats_for_weak = loaded.stats.clone();
  let category_rows = Memo::new(move |_| category_stats(&stats_for_weak, bank_tab.get()));

  // 题库覆盖率与成就判定：与现代风共用。
  let coverage = Coverage::new(loaded.stats.clone());
  let unlocked_ids = model::unlocked_signal(&loaded, coverage);

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.progress")
        subtitle=move || t("learning.practice-exam-mistakes-bookmarks")
      />

      <PageContainer>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label=Signal::derive(move || t("learning.day-streak")) value=move || checkin_streak />
          <Stat label=Signal::derive(move || t("learning.mistakes")) value=move || mistakes />
          <Stat label=Signal::derive(move || t("home.due-for-review")) value=move || due />
          <Stat label=Signal::derive(move || t("learning.answered-total")) value=move || answered_total />
          <Stat label=Signal::derive(move || t("learning.bookmarks")) value=move || bookmarks />
          <Stat label=Signal::derive(move || t("shell.logbook")) value=move || log_count />
          <Stat label=Signal::derive(move || t("learning.grids-worked")) value=move || grid_count />
          <Stat label=Signal::derive(move || t("learning.dxcc-rarity")) value=move || dxcc_done />
          <Stat label=Signal::derive(move || tf("learning.total-study-min", &[&ham_web_core::study_plan::KEEP_DAYS.to_string()])) value=move || total_minutes />
        </div>

        <section class=crate::kit::card_pad_class()>
          <h2 class=card_title_class("mb-3")>{move || t("learning.daily-study-check-in")}</h2>
          <StudyHeatmap days=heatmap_days />
        </section>

        <section class=crate::kit::card_pad_class()>
          <h2 class=card_title_class("mb-2")>{move || t("learning.dxcc-rarity-progress")}</h2>
          <div class="mb-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>{move || t("learning.worked-incl-auto-detected")}</span>
            <span class="tabular-nums">{format!("{dxcc_done} / {dxcc_total}")}</span>
          </div>
          <Progress
            value=(dxcc_done as f64 / dxcc_total as f64 * 100.0).round() as i64
            label=Signal::derive(move || t("learning.dxcc-rarity-progress"))
          />
          <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <a href="/most-wanted" class=format!("{} {}", crate::kit::link_class(), "text-xs")>
              {move || t("learning.go-to-dxcc-rarity")}
            </a>
            <a href="/log#awards" class=format!("{} {}", crate::kit::link_class(), "text-xs")>
              {move || t("learning.dxcc-waz-wac-vucc")}
            </a>
          </div>
        </section>

        <StudyPlanCard editable=true />

        <section class=crate::kit::card_class()>
          <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
            <h2 class=card_title_class("mr-auto")>{move || t("learning.prep-status")}</h2>
            <ChipGroup
              value=Signal::derive(move || exam_bank.get().as_str().to_string())
              on_change=Callback::new(move |v: String| {
                if let Ok(b) = v.parse::<Bank>() {
                  exam_bank.set(b);
                }
              })
              aria_label=Signal::derive(move || t("exam.bank-class"))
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
          <div class="p-4">
            {move || {
              let bank = exam_bank.get();
              view! { <ExamTrend history=Arc::clone(&exam_records) bank=bank /> }
            }}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("learning.bank-coverage")}</h2>
          <div class="space-y-3 p-4">
            {move || {
              if coverage.with(|c| c.is_loading()) {
                return view! {
                  <crate::components::common::LoadingBlock
                    label=Signal::derive(move || t("exam.loading-questions-u-2026"))
                  />
                }
                .into_any();
              }
              let list = coverage.with(|c| c.rows.clone());
              list
                .into_iter()
                .map(|(b, covered, total)| {
                  let pct = covered as f64 / total.max(1) as f64 * 100.0;
                  let left = total.saturating_sub(covered);
                  view! {
                    <div>
                      <div class="mb-1 flex items-center justify-between text-xs">
                        <span>
                          {tf("learning.class", &[&b.to_string()])}
                          {(left > 0 && covered > 0).then(|| view! {
                            <a
                              href=format!("/practice?bank={b}&unseen=1")
                              class="ml-1.5 border px-1.5 py-0.5 text-xs text-primary transition-colors hover:bg-primary/10"
                            >
                              {tf("learning.practice-the-unseen", &[&left.to_string()])}
                            </a>
                          })}
                        </span>
                        <span class="tabular-nums text-muted-foreground">
                          {format!("{covered} / {total} · {pct:.0}%")}
                        </span>
                      </div>
                      <BarMeter value=pct />
                    </div>
                  }
                })
                .collect_view()
                .into_any()
            }}
            {move || {
              coverage
                .with(|c| c.has_failed())
                .then(|| {
                  view! {
                    <crate::components::common::ErrorState
                      title=Signal::derive(move || t("progress.coverage-failed"))
                      on_retry=Callback::new(move |()| coverage.reload())
                    />
                  }
                })
            }}
            <p class="text-xs text-muted-foreground">{move || t("learning.counts-questions-done-in")}</p>
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("learning.achievements")}</h2>
          <div class="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
            {ACHIEVEMENTS
              .iter()
              .map(|a| {
                let is_unlocked = move || unlocked_ids.with(|ids| ids.contains(&a.id));
                view! {
                  <div class=move || if is_unlocked() {
                    "border p-3 text-center"
                  } else {
                    "border border-dashed p-3 text-center text-muted-foreground"
                  }>
                    <div class="text-2xl">{a.icon}</div>
                    <div class="mt-1 text-xs">{move || t(a.name)}</div>
                    <div class="mt-0.5 text-xs text-muted-foreground">{move || t(a.desc)}</div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
            <h2 class=card_title_class("mr-auto")>{move || t("learning.weak-area-analysis")}</h2>
            <ChipGroup
              value=Signal::derive(move || bank_tab.get().map(|b| b.as_str().to_string()).unwrap_or_default())
              on_change=Callback::new(move |v: String| bank_tab.set(v.parse::<Bank>().ok()))
              aria_label=Signal::derive(move || t("learning.weak-area-analysis"))
            >
              <Chip value="".to_string()>
                {view! { {move || t("exam.all")} }.into_any()}
              </Chip>
              {Bank::ALL
                .into_iter()
                .map(|b| {
                  let label = view! { {move || tf("learning.class", &[&b.to_string()])} }.into_any();
                  view! { <Chip value=b.as_str().to_string()>{label}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          </div>
          <div class="space-y-3 p-4">
            {move || {
              let stats = category_rows.get();
              if stats.is_empty() {
                return view! {
                  <p class="text-sm text-muted-foreground">
                    {move || t("learning.after-practice-or-a")}
                  </p>
                }
                .into_any();
              }
              view! {
                <div class="space-y-2.5">
                  {stats
                    .iter()
                    .map(|s| {
                      let rate = s.rate();
                      let bar = rate_tone(rate);
                      let bank = bank_tab.get_untracked().or(main_bank).unwrap_or_default();
                      let name = s.name.clone();
                      let href = format!(
                        "/practice?bank={bank}&topic={}",
                        js_sys::encode_uri_component(s.key)
                      );
                      let topics = top_pages(s.key);
                      let subs = s.subs.clone();
                      view! {
                        <div class="border p-2.5">
                          <div class="mb-1 flex items-center justify-between gap-2 text-xs">
                            <span class="flex min-w-0 flex-wrap items-center gap-1.5">
                              <span>{move || t(&name)}</span>
                              <a
                                href=href
                                class="border px-1.5 py-0.5 text-xs text-primary transition-colors hover:bg-primary/10"
                              >
                                {move || t("shell.practice")}
                              </a>
                              {topics
                                .iter()
                                .map(|(route, label)| {
                                  view! {
                                    <a
                                      href=*route
                                      class="border px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent"
                                    >
                                      {*label}
                                    </a>
                                  }
                                })
                                .collect_view()}
                            </span>
                            <span class="shrink-0 tabular-nums text-muted-foreground">
                              {format!("{} / {} · {:.0}%", s.correct, s.total, rate)}
                            </span>
                          </div>
                          <BarMeter value=rate tone=bar />
                          {(!subs.is_empty()).then(|| {
                            // Tooltip children 需要 `'static`：本闭包内克隆一份 owned。
                            let subs = subs.clone();
                            view! {
                              <div class="mt-2 space-y-1.5 border-t pt-2">
                                {subs
                                  .iter()
                                  .map(|sub| {
                                    // Tooltip children 需要 `'static`：字段先拷成 owned。
                                    let code = sub.code.clone();
                                    let name = sub.name.clone();
                                    let sub_rate = sub.rate();
                                    let sub_bar = rate_tone(sub_rate);
                                    let sub_href = format!(
                                      "/practice?bank={bank}&sub={}",
                                      js_sys::encode_uri_component(&code)
                                    );
                                    view! {
                                      <div>
                                        <div class="flex items-center justify-between gap-2 text-xs">
                                          <span class="flex min-w-0 items-center gap-1 text-muted-foreground">
                                            <span class="shrink-0 font-mono text-xs text-muted-foreground">
                                              {code}
                                            </span>
                                            <Tooltip class="min-w-0 flex-1" label=name.clone()>
                                              <span class="w-full truncate">{name}</span>
                                            </Tooltip>
                                            <a
                                              href=sub_href
                                              class="shrink-0 border px-1 py-px text-xs text-primary transition-colors hover:bg-primary/10"
                                            >
                                              {move || t("learning.practice")}
                                            </a>
                                          </span>
                                          <span class="shrink-0 tabular-nums text-muted-foreground">
                                            {format!("{}/{} · {:.0}%", sub.correct, sub.total, sub_rate)}
                                          </span>
                                        </div>
                                        <BarMeter
                                          value=sub_rate
                                          tone=sub_bar
                                          size=BarSize::Sm
                                          class="ml-4 mt-0.5 w-[calc(100%-1rem)]"
                                        />
                                      </div>
                                    }
                                  })
                                  .collect_view()}
                              </div>
                            }
                          })}
                        </div>
                      }
                    })
                    .collect_view()}
                </div>
                <p class="text-xs text-muted-foreground">
                  {move || t("learning.sorted-by-accuracy-ascending")}
                </p>
              }
              .into_any()
            }}
          </div>
        </section>

        <p class="text-xs text-muted-foreground">
          {move || t("learning.data-from-local-records")}
        </p>
      </PageContainer>
    </div>
  }
}
