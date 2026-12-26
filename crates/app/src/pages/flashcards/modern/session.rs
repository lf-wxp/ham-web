//! 会话带：第 N / M 题、题库与顺序、进度轨、会 / 不会 / 跳过三计数、阶段标签。
//!
//! 只在有题（正面 / 背面 / 结算）时出现；加载与空题库不渲染，避免伪造 0 / 0。
//! 进度轨的填充用 `transform: scaleX()`（变量 `--md-flash-fill`），游标随填充位置移动。

use ham_web_core::flashcards::{self, Phase};
use leptos::prelude::*;

use super::FlashState;
use super::labels::{position_text, session_note_text};
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn FlashSession(state: FlashState) -> impl IntoView {
  view! {
    <div class="md-flash-session">
      <div class="md-flash-session-main">
        <span class="md-label">{move || t("exam.flashcards-session")}</span>
        <div class="md-flash-session-count">
          <b>
            {move || {
              let total = state.questions.with(Vec::len);
              position_text(flashcards::position(state.current.get(), total), total)
            }}
          </b>
          <span class="md-flash-session-note">
            {move || session_note_text(state.bank.get().as_str())}
          </span>
        </div>
      </div>
      <div
        class="md-flash-tape"
        role="progressbar"
        aria-label=move || t("exam.flashcards-progress-aria")
        aria-valuemin="1"
        aria-valuemax=move || state.questions.with(Vec::len).to_string()
        aria-valuenow=move || {
          let total = state.questions.with(Vec::len);
          flashcards::position(state.current.get(), total).to_string()
        }
        style=move || {
          let total = state.questions.with(Vec::len);
          let rate = flashcards::progress(state.current.get(), total, state.finished.get());
          format!("--md-flash-fill: {rate:.4}")
        }
      >
        <span class="md-flash-tape-fill" aria-hidden="true"></span>
        <span class="md-flash-tape-head" aria-hidden="true"></span>
      </div>
      <span
        class="md-flash-counts"
        role="group"
        aria-label=move || t("exam.flashcards-counts-aria")
      >
        {move || t("exam.know")}
        <b data-tone="known">{move || state.known.get()}</b>
        {move || t("exam.don-t-know")}
        <b data-tone="unknown">{move || state.unknown.get()}</b>
        {move || t("exam.skipped")}
        <b data-tone="skip">{move || state.skipped.get()}</b>
      </span>
      <div class="md-flash-session-state">
        {move || {
          let total = state.questions.with(Vec::len);
          let phase =
            flashcards::phase(false, total, state.finished.get(), state.revealed.get());
          let (key, tone) = match phase {
            Phase::Back => ("exam.flashcards-back", BadgeTone::Blue),
            Phase::Finished => ("exam.flashcards-done", BadgeTone::Green),
            _ => ("exam.flashcards-front", BadgeTone::Neutral),
          };
          view! { <Badge tone=tone>{t(key)}</Badge> }
        }}
      </div>
    </div>
  }
}
