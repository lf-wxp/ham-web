//! 模拟考记录：最近几次常规考试的日期 / 得分 / 是否及格。

use std::sync::Arc;

use ham_web_core::exam_history::{ExamRecord, ExamSummary, regular};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanelBody;
use crate::ui::intl::decimal;
use crate::ui::{Badge, BadgeTone};
use crate::util::local_day;

/// 列表里展示最近几次（面板 meta 与文案里的数字也读这个常量）。
const SHOWN: usize = 4;

struct ExamRow {
  bank: String,
  date: String,
  /// 正确率（0–100）；格式化放进响应式闭包，切语言（小数点 / 千分位）才会重算。
  percent: f64,
  passed: bool,
}

/// 最近 [`SHOWN`] 次模拟考。`records` 为全部历史（含薄弱组卷与旧记录，组件内按 `regular` 过滤）。
#[component]
pub(super) fn ExamPanel(records: Arc<Vec<ExamRecord>>, summary: ExamSummary) -> impl IntoView {
  // 与汇总同一口径（`regular`）：不含薄弱组卷与题库无法解析的旧记录。
  let mut recent: Vec<&ExamRecord> = regular(&records).collect();
  recent.sort_by_key(|r| std::cmp::Reverse(r.timestamp));
  let rows: Vec<ExamRow> = recent
    .into_iter()
    .take(SHOWN)
    .map(|r| ExamRow {
      bank: r.bank.clone(),
      date: local_day(r.timestamp as f64),
      percent: r.percent(),
      passed: r.is_pass(),
    })
    .collect();
  let empty = rows.is_empty();
  view! {
    <SectionCard
      title=Signal::derive(move || t("progress.exams-panel"))
      meta=ViewFn::from(move || tf("progress.exams-kicker", &[&SHOWN.to_string()]))
    >
      <ModernPanelBody stack=true class="gap-2.5">
        {if empty {
          view! {
            <p class="md-muted md-sm">
              {move || t("progress.exams-empty")}
              <a href="/exam" class="md-link ml-1">
                {move || t("common.take-one-link")}
              </a>
            </p>
          }
            .into_any()
        } else {
          view! {
            <div class="flex flex-col">
              {rows
                .into_iter()
                .map(|r| {
                  let percent = r.percent;
                  view! {
                    <div class="flex items-center gap-2.5 border-b py-2.5 text-sm last:border-0">
                      <span class="md-mono md-muted">{r.bank}</span>
                      <span class="md-mono">{r.date}</span>
                      <span class="md-mono ml-auto">{move || format!("{}%", decimal(percent, 0))}</span>
                      {if r.passed {
                        view! {
                          <Badge tone=BadgeTone::Blue>{move || t("exam.qsl-pass")}</Badge>
                        }
                          .into_any()
                      } else {
                        view! { <Badge>{move || t("exam.qsl-fail")}</Badge> }.into_any()
                      }}
                    </div>
                  }
                })
                .collect_view()}
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="md-muted md-sm">{move || t("progress.exams-recent")}</span>
              <span class="md-label">
                {move || {
                  tf(
                    "progress.exams-history",
                    &[&summary.passed.to_string(), &summary.count.to_string()],
                  )
                }}
              </span>
            </div>
          }
            .into_any()
        }}
      </ModernPanelBody>
    </SectionCard>
  }
}
