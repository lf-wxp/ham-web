//! 今日简报（idle 左栏）：日期 / 题库 / 状态标签、题量与限时两个大数字、
//! 规则说明与唯一的主操作（开始挑战 / 再挑战一次）。
//!
//! 分数不在这里出现：它只在右栏「今日战绩」里出现一次，避免同一个读数两处重复。
//! 题库为空时显示现有空态文案并禁用主操作，不显示假的 0。

use ham_web_core::daily_challenge::CHALLENGE_MINUTES;
use leptos::prelude::*;

use crate::i18n::{bank_class, t};
use crate::kit_modern::ModernPanel;
use crate::ui::{Badge, BadgeTone, Button, Size, TextValue, Variant};

use super::super::DailyState;

/// 今日简报。
#[component]
pub(super) fn BriefPanel(state: DailyState) -> impl IntoView {
  let total = Signal::derive(move || state.questions.with(|qs| qs.len()));
  let done = Signal::derive(move || {
    state
      .results
      .with(|r| state.today.with_value(|today| r.days.get(today).copied()))
  });
  let bank = Signal::derive(move || bank_class(state.bank.get().as_str()));
  let date = Signal::derive(move || super::short_date(&state.today.get_value()));
  let cta = Signal::derive(move || {
    if done.get().is_some() {
      t("learning.try-again")
    } else {
      t("learning.start-challenge")
    }
  });

  view! {
    <ModernPanel title=TextValue::i18n("learning.today-s-challenge")>
      <div class="md-daily-brief">
        <div class="md-daily-brief-top">
          <span class="md-label">
            {move || date.get()} " · " {move || bank.get()}
          </span>
          {move || {
            if done.get().is_some() {
              view! {
                <Badge tone=BadgeTone::Green>{move || t("learning.daily-completed")}</Badge>
              }
                .into_any()
            } else {
              view! { <Badge>{move || t("learning.daily-not-started")}</Badge> }.into_any()
            }
          }}
        </div>

        <div class="md-daily-metrics">
          <div class="md-daily-metric">
            <span class="md-label">{move || t("learning.daily-metric-count")}</span>
            <b>{move || total.get()}</b>
            <span class="md-label">{move || t("exam.questions").trim().to_owned()}</span>
          </div>
          <div class="md-daily-metric">
            <span class="md-label">{move || t("learning.daily-metric-limit")}</span>
            <b>{format!("{CHALLENGE_MINUTES:02}:00")}</b>
            <span class="md-label">{move || t("learning.daily-unit-minutes")}</span>
          </div>
        </div>

        <p class="md-daily-note">{move || t("learning.daily-same-set-note")}</p>

        {move || {
          (total.get() == 0)
            .then(|| {
              view! {
                <p id="daily-bank-warning" class="md-daily-warning">
                  {move || t("exam.question-bank-unavailable-or")}
                </p>
              }
            })
        }}

        <div class="md-daily-cta">
          {move || {
            let label = cta.get();
            // 禁用动作要能被读屏问出「为什么不能点」：警告常驻在按钮上方，
            // 只有空题库这一支把它连到 `aria-describedby`（`ui/button.rs` 的 prop 约定）。
            if total.get() == 0 {
              view! {
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  disabled=Signal::stored(true)
                  aria_describedby="daily-bank-warning"
                  on_click=state.start
                >
                  {label}
                </Button>
              }
                .into_any()
            } else {
              view! {
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  on_click=state.start
                >
                  {label}
                </Button>
              }
                .into_any()
            }
          }}
        </div>
      </div>
    </ModernPanel>
  }
}
