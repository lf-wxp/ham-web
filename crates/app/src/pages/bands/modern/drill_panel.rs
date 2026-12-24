//! 04 频率 ↔ 波段换算台：题面读数 + 2×2 四选一 + 反馈 + 本次正确 / 错误 + 下一题。
//!
//! 上题答案仍可作为干扰项；判分、计数与焦点交接都走共享 `ChoiceDrill`。

use ham_web_core::bands::BAND_QUIZ_POOL;
use ham_web_core::exam::{ChoicePick, pick_four_choices_except};
use leptos::html;
use leptos::prelude::*;

use super::drill_option::DrillOption;
use super::{drill_meta_text, drill_sub_text, freq_text};
use crate::i18n::t;
use crate::kit_modern::{ChoiceDrill, ModernPanel, PanelTitleTag};
use crate::ui::{Button, TextValue, Variant};

fn draw(previous: Option<usize>) -> Option<ChoicePick> {
  pick_four_choices_except(
    BAND_QUIZ_POOL,
    |entry| entry.0,
    previous,
    &mut crate::util::random,
  )
}

#[component]
pub(super) fn DrillPanel() -> impl IntoView {
  let drill = ChoiceDrill::<ChoicePick, usize>::new(draw(None));
  let question = drill.question;
  let outcome = drill.outcome;
  let prompt = NodeRef::<html::Div>::new();
  let next = Callback::new(move |()| {
    let previous = question.get_untracked().map(|q| q.answer);
    drill.advance(
      || draw(previous),
      move || {
        if let Some(el) = prompt.get_untracked() {
          let _ = el.focus();
        }
      },
    );
  });

  let option_slots = move || {
    let pick = question.get()?;
    let options = pick
      .options
      .into_iter()
      .enumerate()
      .map(|(position, index)| {
        let is_answer = index == pick.answer;
        view! { <DrillOption position=position index=index is_answer=is_answer drill=drill /> }
      })
      .collect_view();
    Some(options)
  };

  view! {
    <ModernPanel
      class="md-bd-drill"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bd-drill-title"
      aria_labelledby="md-bd-drill-title"
      title=TextValue::i18n("knowledge.bd-drill-title")
      meta=TextValue::from(Signal::derive(drill_meta_text))
    >
      <p class="md-bd-section-intro">{move || t("knowledge.bd-drill-intro")}</p>
      <div class="md-bd-drill-body">
        <div
          class="md-bd-question"
          tabindex="-1"
          node_ref=prompt
          role="group"
          aria-labelledby="md-bd-prompt md-bd-frequency"
        >
          <span class="md-bd-q-label md-mono">{move || t("knowledge.bd-drill-label")}</span>
          <p id="md-bd-prompt" class="md-bd-q-text">{move || t("knowledge.which-band-question")}</p>
          <div id="md-bd-frequency" class="md-bd-q-read">
            <b class="md-mono">{move || question.get().map(|q| freq_text(BAND_QUIZ_POOL[q.answer].1))}</b>
            <i class="md-mono">"MHz"</i>
          </div>
          <span class="md-bd-q-sub md-mono">{move || drill_sub_text()}</span>
        </div>
        <div class="md-bd-drill-side">
          <div
            class="md-bd-options"
            role="group"
            aria-label=move || t("knowledge.bd-options-aria")
          >
            {option_slots}
          </div>
          <div class="md-bd-drill-foot">
            <p
              class="md-bd-feedback"
              data-tone=move || match outcome.get() {
                None => "idle",
                Some(pick) if pick.ok => "right",
                Some(_) => "wrong",
              }
              aria-live="polite"
            >
              {move || match outcome.get() {
                None => view! { {t("knowledge.bd-feedback-idle")} }.into_any(),
                Some(pick) if pick.ok => view! { {t("learning.correct")} }.into_any(),
                Some(_) => {
                  let band = question.get().map(|q| BAND_QUIZ_POOL[q.answer].0);
                  view! {
                    {t("exam.correct-answer-prefix")}
                    <span class="md-mono">{band}</span>
                  }
                  .into_any()
                }
              }}
            </p>
            <div class="md-bd-score" role="group" aria-label=move || t("knowledge.bd-score-aria")>
              <span>
                <i>{move || t("exam.correct-label")}</i>
                <b class="md-mono">{move || drill.correct.get()}</b>
              </span>
              <span>
                <i>{move || t("exam.wrong-label")}</i>
                <b class="md-mono">{move || drill.wrong.get()}</b>
              </span>
            </div>
            {move || {
              let variant = if outcome.get().is_some() { Variant::Default } else { Variant::Outline };
              view! {
                <Button node_ref=drill.next_ref variant=variant on_click=next>
                  {move || t("exam.next")}
                </Button>
              }
            }}
          </div>
        </div>
      </div>
    </ModernPanel>
  }
}
