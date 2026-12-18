//! RST 测验：从 R/S/T 共 23 个代码随机抽 1 个，4 选 1 判读。
//!
//! 题面是 44px 通道读数 + 通道名（带色点）与范围提示；选项 A–D 两列等权，答后正确项绿、
//! 错选红、其余退为次要色，并标出「你的选择 / 正确答案」；判定带给出完整含义。
//! 状态机走共享 `kit_modern::ChoiceDrill`，换题后焦点回到题面。

use ham_web_core::rst;
use leptos::html;
use leptos::prelude::*;

use super::super::draw_question;
use super::{channel_max, channel_name_key, outcome_tone, outcome_verdict, quiz_meta_text};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ChoiceDrill, ModernJudgeFeedback, ModernJudgeNext, ModernJudgeScores};
use crate::ui::{Button, TextValue, Variant};

/// 选项字母（A–D）；超出范围时退化为空串（目前固定 4 项）。
const LETTERS: [&str; 4] = ["A", "B", "C", "D"];

#[component]
pub(super) fn RstQuiz() -> impl IntoView {
  let drill = ChoiceDrill::<rst::RstQuestion, usize>::new(draw_question());
  let question = drill.question;
  let outcome = drill.outcome;
  let correct = drill.correct;
  let wrong = drill.wrong;
  let next_ref = drill.next_ref;
  let question_ref = NodeRef::<html::Div>::new();

  let judge = Callback::new(move |chosen: usize| {
    if let Some(ok) = question.with_untracked(|q| q.as_ref().map(|q| q.is_correct(chosen))) {
      drill.answer(chosen, ok);
    }
  });

  let next = Callback::new(move |()| {
    drill.advance(draw_question, move || {
      if let Some(el) = question_ref.get_untracked() {
        let _ = el.focus();
      }
    });
  });

  let channel = move || question.with(|q| q.as_ref().map(|q| q.channel));
  let channel_of = move || channel().map(|ch| ch.to_string());

  let feedback_tone = Signal::derive(move || outcome_tone(outcome.get().map(|outcome| outcome.ok)));

  let verdict = Signal::derive(move || outcome_verdict(outcome.get().map(|outcome| outcome.ok)));

  let detail = Signal::derive(move || {
    let Some(result) = outcome.get() else {
      return t("knowledge.rst-quiz-feedback-idle");
    };
    let Some((code, answer)) = question.with(|q| q.as_ref().map(|q| (q.code, q.answer))) else {
      return String::new();
    };
    let meaning = kt_tracked(answer);
    if result.ok {
      tf("common.pair", &[code, &meaning])
    } else {
      tf("knowledge.rst-answer-detail", &[code, &meaning])
    }
  });

  view! {
    <div class="md-rst-drill">
      <div class="md-rst-drill-head">
        <h3>{move || t("knowledge.rst-quiz")}</h3>
        <span class="md-rst-drill-meta md-mono">{move || quiz_meta_text()}</span>
      </div>
      <p class="md-rst-drill-hint">{move || t("knowledge.what-does-this-signal")}</p>

      <div
        class="md-rst-quiz-q"
        tabindex="-1"
        node_ref=question_ref
      >
        <span class="md-rst-quiz-code md-mono" data-ch=channel_of>
          {move || question.with(|q| q.as_ref().map(|q| q.code))}
        </span>
        <span class="md-rst-quiz-channel" data-ch=channel_of>
          <i aria-hidden="true"></i>
          <span>{move || channel().map(|ch| t(channel_name_key(ch)))}</span>
        </span>
        <span class="md-rst-quiz-hint">
          {move || {
            channel().map(|ch| {
              tf("knowledge.rst-pick-range", &[&channel_max(ch).to_string()])
            })
          }}
        </span>
      </div>

      <div class="md-rst-options">
        {move || {
          let Some(current) = question.get() else {
            return ().into_any();
          };
          let picked = outcome.get();
          current
            .options
            .into_iter()
            .enumerate()
            .map(|(index, option)| {
              let is_answer = current.is_correct(index);
              let state = match picked {
                None => "",
                Some(_) if is_answer => "right",
                Some(outcome) if index == outcome.chosen => "wrong",
                Some(_) => "muted",
              };
              let flag_key = match picked {
                None => None,
                Some(outcome) if is_answer && outcome.ok => {
                  Some("exam.prefixes-picked-correct")
                }
                Some(_) if is_answer => Some("exam.correct-answer"),
                Some(outcome) if index == outcome.chosen => Some("exam.review-your-choice"),
                Some(_) => None,
              };
              let letter = LETTERS.get(index).copied().unwrap_or("");
              let disabled = picked.is_some();
              view! {
                <Button
                  variant=Variant::Outline
                  class="md-rst-option"
                  attr:data-state=state
                  disabled=Signal::stored(disabled)
                  on_click=Callback::new(move |()| judge.run(index))
                >
                  <span class="md-rst-option-letter md-mono" aria-hidden="true">{letter}</span>
                  <span class="md-rst-option-text">{move || kt_tracked(option)}</span>
                  {flag_key
                    .map(|key| {
                      view! { <span class="md-rst-option-flag">{move || t(key)}</span> }
                    })}
                </Button>
              }
            })
            .collect_view()
            .into_any()
        }}
      </div>

      <ModernJudgeFeedback tone=feedback_tone verdict=verdict detail=detail>
        <ModernJudgeNext
          answered=Signal::derive(move || outcome.get().is_some())
          node_ref=next_ref
          on_click=next
        />
      </ModernJudgeFeedback>

      <ModernJudgeScores
        correct=Signal::derive(move || correct.get())
        wrong=Signal::derive(move || wrong.get())
        note=TextValue::i18n("knowledge.rst-quiz-score-note")
      />
    </div>
  }
}
