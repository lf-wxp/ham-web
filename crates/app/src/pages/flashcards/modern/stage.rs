//! 卡面舞台：共享题卡（`.md-q`）+ 思考提示 / 折叠解析（`.md-expl`）+ 操作条。
//!
//! 题卡沿用全站 `QuestionCard`：`hide_options` 保证正面不渲染选项、`read_only` 让
//! 揭晓后的选项只读、`reveal_unanswered` 让未作答也直接给出答案与解析。
//! 本组件体里**不读** `revealed`（只交给 `Signal::derive`、响应式属性与内层闭包），
//! 否则揭晓会重建整张题卡（`modern_interact.spec.ts` 守着）。
//! 手势：正面右划揭晓、左划跳过；背面右划「会」、左划「不会」。

use ham_web_core::QuestionItem;
use leptos::prelude::*;

use super::FlashState;
use super::actions::FlashActions;
use super::focus;
use super::think::FlashThink;
use crate::components::question_card::QuestionCard;
use crate::gesture::{Swipe, swipe_handlers};

#[component]
pub(super) fn FlashStage(
  state: FlashState,
  question: QuestionItem,
  index: usize,
  total: usize,
) -> impl IntoView {
  let (swipe_start, swipe_end) = swipe_handlers(Callback::new(move |s| {
    match (state.revealed.get_untracked(), s) {
      (true, Swipe::Right) => {
        state.mark.run(true);
        focus::focus_primary();
      }
      (true, Swipe::Left) => {
        state.mark.run(false);
        focus::focus_primary();
      }
      (false, Swipe::Left) => {
        state.skip.run(());
        focus::focus_primary();
      }
      (false, Swipe::Right) => {
        state.reveal.run(());
        focus::focus_answer();
      }
    }
  }));
  let show_answer = Signal::derive(move || state.revealed.get());
  let explanation = Signal::stored(question.explanation.clone());
  let bank = state.bank.get_untracked();
  let foot = ViewFn::from(move || view! { <FlashThink state=state /> });

  view! {
    <div
      class="md-flash-cardzone"
      data-face=move || if state.revealed.get() { "back" } else { "front" }
      on:touchstart=swipe_start
      on:touchend=swipe_end
    >
      <QuestionCard
        index=index
        total=total
        question=question
        selected=Signal::stored(Vec::<String>::new())
        on_change=Callback::new(|_: Vec<String>| {})
        show_answer=show_answer
        read_only=Signal::stored(true)
        reveal_unanswered=true
        hide_options=true
        collapsible_explanation=true
        bank=Some(bank)
        explanation=Some(explanation)
        foot=Some(foot)
      />
      <FlashActions state=state />
    </div>
  }
}
