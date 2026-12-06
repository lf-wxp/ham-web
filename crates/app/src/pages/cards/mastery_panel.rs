//! 掌握度面板：S 表读数 + 分格进度 + 已学 / 熟记读数（设计板 `review.js` 右栏第一块）。
//!
//! 表盘读数取「整个卡组的平均 S 格」（口径在 `Schedule::deck_reading`，未学的卡按 S0 计入分母）：
//! `CardState::s_level` 把复习间隔映射到 0–9 格，S9 = 间隔 ≥ 21 天（熟记）。
//! 与首页备考信号同一套半圆表盘，只是读数来源不同。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::SMeter;
use crate::ui::Progress;

use super::DeckStats;

#[component]
pub(super) fn MasteryPanel(#[prop(into)] stats: Signal<DeckStats>) -> impl IntoView {
  let units = Signal::derive(move || stats.with(|s| (s.total > 0).then_some(s.avg_units)));
  let percent = Signal::derive(move || {
    stats.with(|s| {
      if s.total == 0 {
        0
      } else {
        (s.learned as f64 / s.total as f64 * 100.0).round() as i64
      }
    })
  });
  let learned_label = Signal::derive(move || {
    stats.with(|s| {
      tf(
        "learning.learned-mature",
        &[&s.learned.to_string(), &s.mature.to_string()],
      )
    })
  });
  let queue_label =
    Signal::derive(move || stats.with(|s| tf("exam.queue-count", &[&s.queue.to_string()])));

  view! {
    <div class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("exam.mastery-panel")}</h2>
        <span class="md-card-meta md-label">{move || t("exam.mastery-kicker")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <div class="flex flex-col items-center gap-2">
          // 表盘自己的 aria-label 已经带「当前卡组」，这行视觉标签对读屏隐藏。
          <span class="md-label" aria-hidden="true">
            {move || t("exam.current-deck")}
          </span>
          <SMeter
            units=units
            label=Signal::derive(move || t("exam.current-deck"))
            pass_label=Signal::derive(move || t("exam.mastery-kicker"))
          />
        </div>
        <p class="md-muted text-xs">{move || t("exam.mastery-note")}</p>
        <div class="flex flex-col gap-2" data-testid="card-mastery-bar">
          <Progress value=percent label=learned_label />
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="md-label">{move || learned_label.get()}</span>
            <span class="md-label">{move || queue_label.get()}</span>
          </div>
        </div>
      </div>
    </div>
  }
}
