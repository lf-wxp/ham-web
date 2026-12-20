//! 练习反馈区：正确 / 判错 / 结算三态只显示当前那一条（结算态只在整轮结束时出现）。

use ham_web_core::ft8_practice::{Session, Verdict};
use leptos::prelude::*;

use crate::components::ft8_practice::mistake_text;
use crate::i18n::{t, tf};

#[component]
pub(super) fn PracticeFeedback(
  session: RwSignal<Session>,
  feedback: RwSignal<Option<Verdict>>,
  finished: Signal<bool>,
) -> impl IntoView {
  let live = move || {
    if finished.get() {
      return None;
    }
    feedback.get().map(|current| match current {
      Verdict::Correct { text, .. } => view! {
        <div class="md-ft8-feedback-item" data-tone="right">
          <span class="md-ft8-feedback-tag">{move || t("exam.correct-label")}</span>
          <p class="md-ft8-feedback-text">
            {tf("radio.practice-correct", &[&text])}
          </p>
        </div>
      }
      .into_any(),
      Verdict::Wrong(m) => view! {
        <div class="md-ft8-feedback-item" data-tone="wrong">
          <span class="md-ft8-feedback-tag">
            {move || t("knowledge.ft8-verdict-wrong")}
          </span>
          <p class="md-ft8-feedback-text">{mistake_text(&m)}</p>
        </div>
      }
      .into_any(),
    })
  };

  let score = move || {
    finished.get().then(|| {
      let score = session.with(Session::score);
      let text = tf(
        "radio.practice-done",
        &[
          &score.my_turns.to_string(),
          &score.first_try.to_string(),
          &score.mistakes.to_string(),
        ],
      );
      view! {
        <div class="md-ft8-feedback-item" data-tone="score">
          <span class="md-ft8-feedback-tag">
            {move || t("knowledge.ft8-verdict-score")}
          </span>
          <p class="md-ft8-feedback-text" data-testid="practice-score">
            {text}
          </p>
        </div>
      }
    })
  };

  view! {
    <div class="md-ft8-feedback" role="status">
      <div class="md-ft8-feedback-live" data-testid="practice-feedback">
        {move || live()}
      </div>
      {move || score()}
    </div>
  }
}
