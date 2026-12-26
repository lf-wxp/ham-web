//! 三计数格（会 / 不会 / 跳过）：右栏本轮读数与结算卡共用同一块。
//!
//! 每格三行：标签 + 等宽大数字 + 后果说明；颜色只是辅助，语义由标签与文字承担。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn FlashTrio(
  #[prop(into)] known: Signal<usize>,
  #[prop(into)] unknown: Signal<usize>,
  #[prop(into)] skipped: Signal<usize>,
) -> impl IntoView {
  view! {
    <div class="md-flash-trio">
      <div class="md-flash-trio-item" data-tone="known">
        <span class="md-label">{move || t("learning.know")}</span>
        <b>{move || known.get()}</b>
        <span>{move || t("exam.flashcards-known-note")}</span>
      </div>
      <div class="md-flash-trio-item" data-tone="unknown">
        <span class="md-label">{move || t("learning.don-t-know")}</span>
        <b>{move || unknown.get()}</b>
        <span>{move || t("exam.flashcards-unknown-note")}</span>
      </div>
      <div class="md-flash-trio-item" data-tone="skip">
        <span class="md-label">{move || t("exam.skip")}</span>
        <b>{move || skipped.get()}</b>
        <span>{move || t("exam.flashcards-skip-note")}</span>
      </div>
    </div>
  }
}
