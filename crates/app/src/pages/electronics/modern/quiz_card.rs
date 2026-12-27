//! 02 识别台主卡：题面屏 + 四选一 + 反馈行 + 计数与「下一题」+ 题源 chips。
//!
//! 状态机复用共享 `ChoiceDrill` 与 `ModernDrillOption`：选项不加 A–D 字母键（题干里的
//! `C` 是电容符号，字母键会与元件符号混淆，真实页也没有键盘快捷键）；点选即判分并锁定
//! 全部选项，答后焦点移到「下一题」；答对选中项转绿并显示「正确」，答错选中项转红并在
//! 反馈行标出正确答案。题面取正确那条的「符号 / 单位」串，选项只取元件名；计数只在
//! 内存，刷新归零。

use ham_web_core::electronics::{COMPONENTS, ELECTRONIC_PART_GROUPS, ElectronicsQuizQuestion};
use leptos::prelude::*;

use super::labels::{part_group, pool_note_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ChoiceDrill, DrillState, MIcon, ModernDrillOption, ModernIcon};
use crate::ui::{Button, Variant};
use crate::util::random;

#[component]
pub(super) fn ElQuizCard() -> impl IntoView {
  let drill = ChoiceDrill::<ElectronicsQuizQuestion, usize>::new(
    ham_web_core::electronics::electronics_quiz_question(&mut random),
  );
  let question = drill.question;
  let outcome = drill.outcome;
  let feedback = move || outcome.get().map(|pick| pick.ok);
  let unavailable = Memo::new(move |_| question.with(Option::is_none));
  let verdict = Signal::derive(move || t("exam.correct-label"));

  let on_next = Callback::new(move |()| {
    drill.advance(
      || ham_web_core::electronics::electronics_quiz_question(&mut random),
      || {},
    );
  });

  let pool_chips = COMPONENTS
    .iter()
    .enumerate()
    .map(|(index, &(name, _, _))| {
      let tone = part_group(index).map_or(ELECTRONIC_PART_GROUPS[0].tone, |group| group.tone);
      view! {
        <span data-tone=tone>{move || kt_tracked(name)}</span>
      }
    })
    .collect_view();

  view! {
    <div class="md-el-quiz">
      <div class="md-el-quiz-head">
        <span class="md-el-quiz-kicker md-mono">
          {move || t("knowledge.el-quiz-kicker")}
        </span>
      </div>
      {move || {
        if unavailable.get() {
          return view! {
            <p class="md-drill-feedback" role="status" aria-live="polite">
              {move || t("knowledge.el-quiz-feedback-unavailable")}
            </p>
          }
            .into_any();
        }
        view! {
          <div class="md-el-prompt">
            <span class="md-el-prompt-label">
              {move || t("knowledge.which-component-matches-this")}
            </span>
            <b class="md-el-prompt-text md-mono">
              {move || {
                question
                  .with(|current| {
                    current.map(|current| kt_tracked(current.prompt())).unwrap_or_default()
                  })
              }}
            </b>
          </div>
          <div class="md-el-opts">
            {move || {
              let Some(current) = question.get() else {
                return ().into_any();
              };
              (0..4)
                .map(|position| {
                  let is_answer = current.options[position] == current.answer;
                  let name = current.option_name(position);
                  let state = Signal::derive(move || match outcome.get() {
                    Some(pick) if pick.chosen == position => {
                      if pick.ok {
                        DrillState::Right
                      } else {
                        DrillState::Wrong
                      }
                    }
                    _ => DrillState::Idle,
                  });
                  let disabled = Signal::derive(move || outcome.get().is_some());
                  let on_click = Callback::new(move |()| drill.answer(position, is_answer));
                  view! {
                    <ModernDrillOption
                      state=state
                      disabled=disabled
                      verdict=verdict
                      on_click=on_click
                    >
                      {move || kt_tracked(name)}
                    </ModernDrillOption>
                  }
                })
                .collect_view()
                .into_any()
            }}
          </div>
          <p
            class="md-drill-feedback"
            role="status"
            aria-live="polite"
            data-state=move || match feedback() {
              Some(true) => Some("right"),
              Some(false) => Some("wrong"),
              None => None,
            }
          >
            {move || match feedback() {
              None => view! { {move || t("knowledge.el-quiz-feedback-idle")} }.into_any(),
              Some(true) => {
                view! {
                  <ModernIcon kind=MIcon::Check />
                  {move || t("learning.correct")}
                  " · "
                  {move || {
                    question
                      .with(|current| {
                        current.map(|current| kt_tracked(current.answer_name())).unwrap_or_default()
                      })
                  }}
                }
                  .into_any()
              }
              Some(false) => {
                view! {
                  {move || t("exam.correct-answer-prefix")}
                  {move || {
                    question
                      .with(|current| {
                        current.map(|current| kt_tracked(current.answer_name())).unwrap_or_default()
                      })
                  }}
                }
                  .into_any()
              }
            }}
          </p>
        }
          .into_any()
      }}
      <div class="md-el-quiz-foot">
        <div class="md-el-counts">
          <span>{move || t("exam.correct-label")} " " <b class="md-mono">{move || drill.correct.get()}</b></span>
          <span>{move || t("exam.wrong-label")} " " <b class="md-mono">{move || drill.wrong.get()}</b></span>
        </div>
        <Button
          variant=Variant::Outline
          node_ref=drill.next_ref
          disabled=Signal::derive(move || question.with(Option::is_none))
          on_click=on_next
        >
          {move || t("exam.next")}
        </Button>
      </div>
      <div class="md-el-pool">
        <div class="md-el-pool-head">
          <span>{move || t("knowledge.el-pool-title")}</span>
          <span class="md-mono">{move || super::labels::pool_count_text()}</span>
        </div>
        <div class="md-el-pool-chips">{pool_chips}</div>
        <p class="md-el-pool-note">{move || pool_note_text()}</p>
      </div>
    </div>
  }
}
