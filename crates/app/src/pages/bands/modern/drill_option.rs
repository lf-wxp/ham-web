//! 04 换算台的一个选项：A–D + 波段名 + 作答后的标旗（你的选择 / 正确答案）。
//!
//! 答后锁选项：所选对绿、错红，正确项绿，其余灰；状态只读信号，不改数据。

use ham_web_core::bands::BAND_QUIZ_POOL;
use ham_web_core::exam::ChoicePick;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ChoiceDrill;

const LETTERS: [&str; 4] = ["A", "B", "C", "D"];

#[component]
pub(super) fn DrillOption(
  position: usize,
  index: usize,
  is_answer: bool,
  drill: ChoiceDrill<ChoicePick, usize>,
) -> impl IntoView {
  let outcome = drill.outcome;
  let state = move || match outcome.get() {
    None => "",
    Some(_) if is_answer => "right",
    Some(pick) if pick.chosen == index => "wrong",
    Some(_) => "muted",
  };
  let flag = move || match outcome.get() {
    Some(pick) if is_answer && pick.ok => t("exam.prefixes-picked-correct"),
    Some(_) if is_answer => t("exam.correct-answer"),
    Some(pick) if pick.chosen == index => t("exam.review-your-choice"),
    _ => String::new(),
  };
  let letter = LETTERS[position];

  view! {
    <button
      type="button"
      class="md-bd-option"
      data-state=state
      aria-pressed=move || if outcome.get().is_some_and(|p| p.chosen == index) { "true" } else { "false" }
      disabled=move || outcome.get().is_some()
      on:click=move |_| drill.answer(index, is_answer)
    >
      <span class="md-bd-opt-letter md-mono" aria-hidden="true">{letter}</span>
      <span class="md-bd-opt-band md-mono">{BAND_QUIZ_POOL[index].0}</span>
      <span class="md-bd-opt-flag">{flag}</span>
    </button>
  }
}
