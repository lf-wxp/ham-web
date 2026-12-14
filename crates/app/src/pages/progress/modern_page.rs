//! 学习统计（现代风）：按设计板 `docs/design/modern/s9/src/pages/progress.js` 落地。
//!
//! 版式：8 张读数卡 → 7fr/5fr 双栏（值机记录 / 7 日柱 / 学习计划 + 备考信号 / 薄弱
//! TOP3 / 模拟考记录）→ DXCC / 覆盖率双栏 → 薄弱知识点 → 备考趋势 → 成就墙。
//! 数据口径与像素风分支一致（都走 `model.rs` 与 `ham-web-core`）；时间范围沿用原页面
//! （热力图近 13 周、7 日柱、14 日计划柱、模拟考近 4 次）。首屏只放读数卡与上方双栏，
//! 其余块都包 `Deferred`，首帧之后再挂。

use std::sync::Arc;

use ham_web_core::Bank;
use ham_web_core::category_stats::{RateLevel, category_stats, rate_level};
use ham_web_core::study_plan::HEATMAP_WEEKS;
use leptos::prelude::*;

use super::activity_panel::ActivityPanel;
use super::awards_panel::AwardsPanel;
use super::coverage_panel::CoveragePanel;
use super::dxcc_panel::DxccPanel;
use super::exam_panel::ExamPanel;
use super::model::{self, Coverage};
use super::plan_panel::PlanPanel;
use super::readiness_panel::ReadinessPanel;
use super::weak_panel::WeakPanel;
use super::weak_topics_panel::WeakTopicsPanel;
use super::week_panel::WeekPanel;
use crate::components::common::Deferred;
use crate::i18n::{t, tf};
use crate::kit_modern::{
  LedKind, MeterRow, ModernExamTrend, ModernLed, ModernPageHead, ModernStatCard,
};
use crate::ui::intl::decimal;
use crate::ui::{Badge, BadgeTone, Chip, ChipGroup};
use crate::util::local_today;

/// 学习统计页（现代风）。
#[component]
pub(super) fn ModernProgressPage() -> impl IntoView {
  let loaded = model::load();
  let summary = loaded.summary;
  let today = local_today();
  let heat = loaded.daily.calendar_days(&today, HEATMAP_WEEKS);
  let week = model::recent_counts(&loaded.daily, &today, 7);
  let coverage = Coverage::new(Arc::clone(&loaded.stats));
  let unlocked = model::unlocked_signal(&loaded, coverage);
  let default_bank = loaded.main_bank.unwrap_or_default();

  // 薄弱 TOP3 固定看全库：它在页面上方，不该被下方「薄弱知识点」的题库 chip 牵着走。
  let top_weak = {
    let rows: Vec<_> = category_stats(&loaded.stats, None)
      .into_iter()
      .take(3)
      .collect();
    Signal::derive(move || {
      rows
        .iter()
        .map(|c| MeterRow {
          key: c.key.to_owned(),
          name: t(&c.name),
          percent: c.rate(),
          low: rate_level(c.rate()) != RateLevel::High,
        })
        .collect::<Vec<MeterRow>>()
    })
  };

  // 下方两块各有自己的题库状态：「薄弱知识点」与「备考趋势」互不影响，也不影响首屏的卡片。
  let bank_tab = RwSignal::new(None::<Bank>);
  let stats_for_weak = Arc::clone(&loaded.stats);
  let category_rows = Memo::new(move |_| category_stats(&stats_for_weak, bank_tab.get()));
  let trend_bank = RwSignal::new(default_bank);
  let trend_history = Arc::clone(&loaded.exam_records);

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          title=Signal::derive(move || t("shell.progress"))
          subtitle=Signal::derive(move || t("learning.practice-exam-mistakes-bookmarks"))
          badge=ViewFn::from(|| {
            view! {
              <div class="flex flex-wrap items-center gap-2">
                <Badge tone=BadgeTone::Blue>{move || t("progress.page-tag")}</Badge>
                <ModernLed kind=LedKind::Info>{move || t("progress.page-led")}</ModernLed>
              </div>
            }
          })
        />

        <div class="flex flex-col gap-4">
          <div class="md-stat-grid">
            <ModernStatCard
              value=Signal::derive(move || Some(summary.answered))
              label=Signal::derive(move || t("learning.answered-total"))
              kicker=Signal::derive(move || t("progress.kicker-total"))
            />
            <ModernStatCard
              value=Signal::stored(None::<usize>)
              value_text=Signal::derive(move || format!("{}%", decimal(summary.accuracy, 1)))
              label=Signal::derive(move || t("progress.accuracy-total"))
              kicker=Signal::derive(move || t("progress.kicker-accuracy"))
            />
            <ModernStatCard
              value=Signal::derive(move || Some(summary.streak))
              label=Signal::derive(move || t("learning.day-streak"))
              kicker=Signal::derive(move || {
                tf("progress.kicker-best", &[&summary.best_streak.to_string()])
              })
            />
            <ModernStatCard
              value=Signal::derive(move || Some(summary.exam_count))
              label=Signal::derive(move || t("shell.exam-mock"))
              kicker=Signal::derive(move || {
                tf("progress.kicker-pass", &[&summary.exam_passed.to_string()])
              })
            />
            <ModernStatCard
              value=Signal::derive(move || Some(summary.due))
              label=Signal::derive(move || t("home.due-for-review"))
              kicker=Signal::derive(move || t("progress.kicker-due"))
            />
            <ModernStatCard
              value=Signal::derive(move || Some(summary.mistakes))
              label=Signal::derive(move || t("learning.mistakes"))
              kicker=Signal::derive(move || t("learning.rig-qrm"))
            />
            <ModernStatCard
              value=Signal::derive(move || Some(summary.bookmarks))
              label=Signal::derive(move || t("learning.bookmarks"))
              kicker=Signal::derive(move || t("progress.kicker-saved"))
            />
            <ModernStatCard
              value=Signal::derive(move || Some(summary.log_count))
              label=Signal::derive(move || t("shell.logbook"))
              kicker=Signal::derive(move || t("progress.kicker-qso"))
            />
          </div>

          <div class="md-cols-7-5">
            <div class="flex flex-col gap-3.5">
              <ActivityPanel days=heat today=today.clone() total_minutes=summary.total_minutes />
              <WeekPanel days=week />
              <PlanPanel loaded=loaded.clone() coverage=coverage today=today.clone() />
            </div>
            <div class="flex flex-col gap-3.5">
              <ReadinessPanel history=Arc::clone(&loaded.exam_records) default_bank=default_bank />
              <WeakPanel rows=top_weak />
              <ExamPanel records=Arc::clone(&loaded.exam_records) summary=loaded.exam_summary />
            </div>
          </div>

          // 以下都在首屏之下：首帧之后再挂。占位高度取各块的常见实测下限，免得挂载时把页脚推一下。
          <Deferred min_height="14rem">
            <div class="md-chart-pair">
              <DxccPanel summary=summary />
              <CoveragePanel coverage=coverage />
            </div>
          </Deferred>

          <Deferred min_height="12rem">
            <WeakTopicsPanel rows=category_rows bank_tab=bank_tab default_bank=default_bank />
          </Deferred>

          <Deferred min_height="18rem">
            <section class="md-panel md-panel-flush">
              <div class="md-section-title">
                <h2 class="min-w-0">{move || t("progress.trend-panel")}</h2>
                <span class="md-card-meta md-label">
                  {move || {
                    tf("progress.trend-kicker", &[&ham_web_core::exam_history::RECENT.to_string()])
                  }}
                </span>
              </div>
              <div class="flex flex-col gap-2.5 p-3.5">
                <ChipGroup
                  value=Signal::derive(move || trend_bank.get().as_str().to_owned())
                  on_change=Callback::new(move |v: String| {
                    if let Ok(b) = v.parse::<Bank>() {
                      trend_bank.set(b);
                    }
                  })
                  aria_label=Signal::derive(move || t("exam.bank-class"))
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
                <ModernExamTrend
                  history=Arc::clone(&trend_history)
                  bank=Signal::derive(move || trend_bank.get())
                />
              </div>
            </section>
          </Deferred>

          <Deferred min_height="14rem">
            <AwardsPanel unlocked=unlocked />
          </Deferred>

          <p class="md-muted md-sm">{move || t("learning.data-from-local-records")}</p>
        </div>
      </div>
    </div>
  }
}
