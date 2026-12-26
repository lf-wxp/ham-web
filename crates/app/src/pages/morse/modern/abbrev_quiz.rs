//! 缩语速答：10 条 CW 缩语随机抽 1 条，4 选 1 判分；答后正确项绿、错选红、
//! 其余退为次要色并禁用，900 ms 后自动换题，也可手动下一题；正确 / 错误只在内存。

use ham_web_core::cw_op::CW_ABBREVIATIONS;
use leptos::prelude::*;

use super::super::drills::use_abbrev;
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{JudgeTone, ModernJudgeScores, ModernPanel};
use crate::ui::{Button, Size, TextValue, Variant};

const LETTERS: [&str; 4] = ["A", "B", "C", "D"];

#[component]
pub(super) fn MorseAbbrev() -> impl IntoView {
  let drill = use_abbrev();
  let quiz = drill.quiz;
  let feedback = drill.feedback;

  let meta = TextValue::from(Signal::derive(move || {
    tf("morse.abbrev-meta", &[&CW_ABBREVIATIONS.len().to_string()])
  }));

  view! {
    <ModernPanel
      class="md-morse-aux-panel"
      flush=true
      title=TextValue::i18n("morse.abbreviation-quiz")
      meta=meta
    >
      <div class="md-morse-drill">
        <div class="md-morse-drill-q">
          <span class="md-label">{move || t("morse.abbrev-question")}</span>
          <b class="md-mono">{move || CW_ABBREVIATIONS[drill.pick.get().answer].0}</b>
        </div>
        <div
          class="md-morse-drill-opts"
          role="group"
          aria-label=move || {
            tf(
              "morse.abbrev-options-aria",
              &[CW_ABBREVIATIONS[drill.pick.get().answer].0],
            )
          }
        >
          {move || {
            LETTERS
              .into_iter()
              .zip(drill.pick.get().options)
              .map(|(letter, idx)| {
                let meaning = CW_ABBREVIATIONS[idx].1;
                let state = move || quiz.with(|q| {
                  if q.chosen.is_none() {
                    ""
                  } else if idx == q.pick.answer {
                    "right"
                  } else if q.chosen == Some(idx) {
                    "wrong"
                  } else {
                    "muted"
                  }
                });
                view! {
                  <button
                    type="button"
                    class="md-morse-drill-opt"
                    data-state=state
                    disabled=move || feedback.get().is_some()
                    aria-label=move || {
                      tf(
                        "morse.abbrev-option-aria",
                        &[letter, &core_text_tracked(meaning)],
                      )
                    }
                    on:click=move |_| drill.choose.run(idx)
                  >
                    <span class="md-mono" aria-hidden="true">{letter}</span>
                    <span>{move || core_text_tracked(meaning)}</span>
                  </button>
                }
              })
              .collect_view()
          }}
        </div>
        <div
          class="md-morse-verdict"
          data-tone=move || JudgeTone::from(feedback.get()).attr()
          role="status"
          aria-live="polite"
        >
          {move || quiz.with(|q| {
            let (code, meaning) = CW_ABBREVIATIONS[q.pick.answer];
            match q.chosen {
              None => t("morse.abbrev-verdict-idle"),
              Some(picked) if picked == q.pick.answer => tf(
                "morse.abbrev-verdict-right",
                &[code, &core_text_tracked(meaning)],
              ),
              Some(picked) => tf(
                "morse.abbrev-verdict-wrong",
                &[
                  &core_text_tracked(CW_ABBREVIATIONS[picked].1),
                  code,
                  &core_text_tracked(meaning),
                ],
              ),
            }
          })}
        </div>
        <div class="md-morse-drill-foot">
          <ModernJudgeScores
            correct=Signal::derive(move || quiz.with(|q| q.correct))
            wrong=Signal::derive(move || quiz.with(|q| q.wrong))
          />
          <Button variant=Variant::Ghost size=Size::Sm on_click=drill.next>
            {move || t("exam.next")}
          </Button>
        </div>
      </div>
    </ModernPanel>
  }
}
