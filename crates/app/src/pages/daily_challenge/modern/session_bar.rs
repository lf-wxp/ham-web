//! 答题会话条（吸顶）：剩余时间 / 已答 x / 10 / 10 格进度 / 题库标签 / 交卷。
//!
//! 答题态唯一的固定层（`StickyPanel` 是全站页内吸顶条的唯一来源）。10 格进度只画状态、
//! 不拦截点击（`aria-hidden`），播报由「已答 x / 10」的 live region 承担；
//! 剩余 60 秒内读数转告警红并补一行「到点将自动交卷」（读屏另有一次性的 live 播报），
//! 不闪烁、不做循环动画。

use leptos::prelude::*;

use crate::components::common::StickyPanel;
use crate::i18n::{bank_class, t, tf};
use crate::kit_modern::{ModernReadout, ReadoutSize, ReadoutTone, Verdict};
use crate::ui::{Badge, Button, Size, Variant};

use super::super::DailyState;
use super::model::Readings;

/// 会话条。
#[component]
pub(super) fn SessionBar(state: DailyState, readings: Readings) -> impl IntoView {
  let total = Signal::derive(move || readings.tally.with(|t| t.total()));
  let answered = Signal::derive(move || readings.tally.with(|t| t.answered()));
  let mmss = Signal::derive(move || {
    let s = state.remaining.get();
    format!("{:02}:{:02}", s / 60, s % 60)
  });
  let danger = Signal::derive(move || state.remaining.get() <= 60);
  let tone = Signal::derive(move || {
    if danger.get() {
      ReadoutTone::Danger
    } else {
      ReadoutTone::Normal
    }
  });

  view! {
    <StickyPanel>
      <section id="daily-session" class="md-daily-session">
        <div class="md-daily-session-clock" role="timer">
          <span class="md-label">{move || t("learning.time-left")}</span>
          <ModernReadout text=mmss size=ReadoutSize::Lg tone=tone />
        </div>

        // live region 包住「已答 + 计数」：只播报计数的话读屏听到的是一串没有上下文的数字；
        // 10 格进度是装饰（`aria-hidden`），不进播报。
        <div
          class="md-daily-session-progress"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span class="md-label">{move || t("exam.answered-summary")}</span>
          <b class="md-daily-count">{move || answered.get()} " / " {move || total.get()}</b>
          <span class="md-daily-meter" aria-hidden="true">
            {move || {
              readings
                .verdicts
                .get()
                .into_iter()
                .map(|verdict| {
                  view! { <i data-on=(verdict != Verdict::Blank).then_some("true")></i> }
                })
                .collect_view()
            }}
          </span>
        </div>

        <Badge>{move || bank_class(state.bank.get().as_str())}</Badge>

        <Button
          variant=Variant::Default
          size=Size::Default
          on_click=state.submit
        >
          {move || t("exam.submit")}
        </Button>

        // 到点播报：警告行里带每秒变化的读数，放进 live region 会每秒念一遍；
        // 所以视觉行 `aria-hidden`，另放一个常驻的 live region，只在进入 60 秒时念一句不含读数的话。
        <div class="sr-only" role="status" aria-live="polite">
          {move || danger.get().then(|| t("exam.rules-sim-time"))}
        </div>
        {move || {
          danger
            .get()
            .then(|| {
              view! {
                <p class="md-daily-warning" aria-hidden="true">
                  {tf("exam.time-danger", &[&mmss.get()])}
                </p>
              }
            })
        }}
      </section>
    </StickyPanel>
  }
}
