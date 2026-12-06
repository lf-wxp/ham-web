//! 备考状态折线（设计板 `MOCK TREND` 板）：最近 5 次常规模拟考的正确率与合格线。
//!
//! 与像素风的 [`ExamTrend`](crate::exam_history::ExamTrend) 是两份 DOM：那边是像素网格
//! 坐标系，这里是现代风的细线折线 + 等宽读数。数据口径只有一份（`ham_web_core::exam_history`），
//! 合格线、绿点 / 红点与「可以去考了」的判断都不在这里另算。

use std::sync::Arc;

use ham_web_core::exam_history::{ExamRecord, RECENT, Readiness, Verdict, assess, of_bank};
use ham_web_core::{Bank, ExamRule};
use leptos::prelude::*;

use crate::exam_history::verdict_hint;
use crate::i18n::{t, tf, tp};
use crate::ui::intl::decimal;
use crate::ui::{Badge, BadgeTone};
use crate::util::local_day;

/// 一张折线的全部派生数据：一次算完，视图里不再重复查历史。
#[derive(Clone, PartialEq)]
struct TrendData {
  readiness: Readiness,
  pass_pct: f64,
  /// 纵轴下限（按 10 个百分点取整）。
  low: f64,
  points: Vec<Point>,
  hint: String,
}

#[derive(Clone, PartialEq)]
struct Point {
  x: f64,
  y: f64,
  label: String,
  passed: bool,
  title: String,
}

const W: f64 = 600.0;
const H: f64 = 120.0;
const PAD_X: f64 = 40.0;

/// 百分比 → 纵坐标（`low` 是纵轴下限，100% 在顶）。散点、网格线、合格线共用这一个换算。
fn y_of(low: f64, pct: f64) -> f64 {
  H - (pct - low) / (100.0 - low).max(1.0) * H
}

fn trend_data(history: &[ExamRecord], bank: Bank) -> Option<TrendData> {
  let readiness = assess(history, bank)?;
  let rule = ExamRule::of(bank);
  let all = of_bank(history, bank);
  let records: Vec<&ExamRecord> = all[all.len().saturating_sub(RECENT)..].to_vec();
  let pass_pct = rule.pass_percent();
  let low: f64 = records
    .iter()
    .map(|r| r.percent())
    .fold(pass_pct, f64::min)
    .min(100.0);
  let low = ((low - 10.0) / 10.0).floor().max(0.0) * 10.0;
  let step = if records.len() <= 1 {
    0.0
  } else {
    (W - PAD_X * 2.0) / (records.len() - 1) as f64
  };
  let points: Vec<Point> = records
    .iter()
    .enumerate()
    .map(|(i, r)| {
      let day = local_day(r.timestamp as f64);
      Point {
        x: PAD_X + i as f64 * step,
        y: y_of(low, r.percent()),
        label: day.get(5..).unwrap_or(&day).to_owned(),
        passed: r.is_pass(),
        title: tp(
          "common.questions-answered-accuracy",
          r.correct as u32,
          &[&r.correct.to_string(), &decimal(r.percent(), 0)],
        ),
      }
    })
    .collect();
  let hint = verdict_hint(&readiness, rule.pass, rule.total);
  Some(TrendData {
    readiness,
    pass_pct,
    low,
    points,
    hint,
  })
}

fn badge_tone(verdict: Verdict) -> BadgeTone {
  match verdict {
    Verdict::Ready => BadgeTone::Green,
    Verdict::Almost => BadgeTone::Accent,
    _ => BadgeTone::Neutral,
  }
}

/// 最近 5 次常规模拟考的正确率折线。
#[component]
pub fn ModernExamTrend(
  /// 全部考试历史（含薄弱组卷，组件内部按题库与常规过滤）。
  history: Arc<Vec<ExamRecord>>,
  /// 当前查看的题库。
  #[prop(into)]
  bank: Signal<Bank>,
) -> impl IntoView {
  let data = Memo::new(move |_| trend_data(&history, bank.get()));
  view! {
    <div class="flex flex-col gap-2.5">
      {move || match data.get() {
        None => {
          let bank = bank.get();
          view! {
            <p class="md-muted md-sm">
              {tf("common.no-class-mock-exam", &[&bank.to_string()])}
              <a href=format!("/exam?bank={bank}") class="md-link ml-1">
                {move || t("common.take-one-link")}
              </a>
            </p>
          }
            .into_any()
        }
        Some(d) => {
          let tone = badge_tone(d.readiness.verdict);
          let verdict = crate::data::kt_tracked(d.readiness.verdict.label());
          let hint = d.hint.clone();
          let pass_pct = d.pass_pct;
          let low: f64 = d.low;
          let avg = decimal(d.readiness.average, 1);
          let change = if d.readiness.count >= 2 {
            tp(
              "common.percentage-points",
              d.readiness.trend.abs().round() as u32,
              &[&format!(
                "{}{}",
                if d.readiness.trend >= 0.0 { "+" } else { "" },
                decimal(d.readiness.trend, 0)
              )],
            )
          } else {
            "—".to_owned()
          };
          let readouts = [
            ("progress.trend-recent", d.readiness.count.to_string()),
            ("progress.trend-average", format!("{avg}%")),
            (
              "progress.trend-passed",
              format!("{} / {}", d.readiness.passed, d.readiness.count),
            ),
            ("exam.change", change),
          ];
          let grid = [50.0, 75.0, 100.0]
            .into_iter()
            .filter(|p| *p >= low)
            .map(|p| {
              let y = y_of(low, p);
              view! {
                <line
                  x1=PAD_X
                  x2=W
                  y1=y
                  y2=y
                  stroke="var(--md-border)"
                  stroke-width="1"
                ></line>
                <text
                  x=PAD_X - 6.0
                  y=y + 3.0
                  text-anchor="end"
                  font-size="10"
                  font-family="var(--md-font-mono)"
                  fill="var(--md-fg-muted)"
                >{format!("{}%", decimal(p, 0))}</text>
              }
            })
            .collect_view();
          let pass_y = y_of(low, pass_pct);
          let points: String = d
            .points
            .iter()
            .map(|p| format!("{:.1},{:.1}", p.x, p.y))
            .collect::<Vec<_>>()
            .join(" ");
          let dots = d
            .points
            .into_iter()
            .map(|p| {
              view! {
                <circle cx=p.x cy=p.y r="3.5" fill=if p.passed {
                  "var(--md-green)"
                } else {
                  "var(--md-danger)"
                }>
                  <title>{p.title}</title>
                </circle>
                <text
                  x=p.x
                  y=H + 16.0
                  text-anchor="middle"
                  font-size="10"
                  font-family="var(--md-font-mono)"
                  fill="var(--md-fg-muted)"
                >{p.label}</text>
              }
            })
            .collect_view();
          view! {
            <div class="flex flex-wrap items-center gap-2">
              <Badge tone=tone>{verdict}</Badge>
              <span class="md-muted md-sm">{hint}</span>
            </div>
            <div class="flex flex-wrap gap-2">
              {readouts
                .into_iter()
                .map(|(key, value)| {
                  view! {
                    <div class="md-readout md-readout-inline flex items-baseline gap-2">
                      <span class="md-label">{move || t(key)}</span>
                      <span class="md-mono">{value}</span>
                    </div>
                  }
                })
                .collect_view()}
            </div>
            <svg
              viewBox=format!("-4 -10 {} {}", W + 12.0, H + 26.0)
              class="h-auto w-full"
              role="img"
              aria-label=move || t("common.exam-accuracy-trend")
            >
              {grid}
              <line
                x1=PAD_X
                x2=W
                y1=pass_y
                y2=pass_y
                stroke="var(--md-gold)"
                stroke-width="1"
                stroke-dasharray="4 3"
              ></line>
              <polyline
                points=points
                fill="none"
                stroke="var(--md-accent)"
                stroke-width="2"
              ></polyline>
              {dots}
            </svg>
            <p class="md-muted md-sm">
              {tp(
                "common.the-dashed-line-is",
                RECENT as u32,
                &[&decimal(pass_pct, 0), &RECENT.to_string()],
              )}
            </p>
          }
            .into_any()
        }
      }}
    </div>
  }
}
