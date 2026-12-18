use leptos::prelude::*;

use super::super::draw_question;
use crate::components::quiz_option::QuizOption;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::Button;

/// RST 测验：给信号报告代码选含义。
#[component]
pub(super) fn RstQuiz() -> impl IntoView {
  let question = RwSignal::new(draw_question());
  let feedback = RwSignal::new(None::<bool>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);

  let load_next = move || {
    if let Some(next) = draw_question() {
      question.set(Some(next));
    }
    feedback.set(None);
  };

  let judge = move |chosen: usize| {
    if feedback.get_untracked().is_some() {
      return;
    }
    let Some(ok) = question.with_untracked(|q| q.as_ref().map(|q| q.is_correct(chosen))) else {
      return;
    };
    if ok {
      correct.update(|v| *v += 1);
    } else {
      wrong.update(|v| *v += 1);
    }
    feedback.set(Some(ok));
  };

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("knowledge.rst-quiz")}</h2>
      <div class="space-y-4 p-4">
        <div class=crate::kit::tile_class("flex flex-col items-center gap-2 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("knowledge.what-does-this-signal")}</div>
          <div class="font-mono text-3xl text-primary">
            {move || question.with(|q| q.as_ref().map(|q| q.code))}
          </div>
        </div>
        <div class="grid gap-2 sm:grid-cols-2">
          {move || {
            question
              .with(|q| q.as_ref().map(|q| q.options))
              .into_iter()
              .flatten()
              .enumerate()
              .map(|(index, opt)| {
                view! {
                  <QuizOption
                    class="text-left"
                    disabled=Signal::derive(move || feedback.get().is_some())
                    on_click=Callback::new(move |_| judge(index))
                  >
                    {move || kt_tracked(opt)}
                  </QuizOption>
                }
              })
              .collect_view()
          }}
        </div>
        <div class="flex flex-col items-center gap-3">
          <div class="min-h-5 text-sm">
            {move || {
              feedback.get().map(|ok| {
                if ok {
                  view! {
                    <span class="text-win-text">{move || t("learning.correct")}</span>
                  }
                  .into_any()
                } else {
                  view! {
                    <span class="text-hp-text">
                      {move || t("exam.correct-answer-prefix")}
                      {move || question.with(|q| q.as_ref().map(|q| kt_tracked(q.answer)))}
                    </span>
                  }
                  .into_any()
                }
              })
            }}
          </div>
          <Button on_click=Callback::new(move |_| load_next())>
            {move || t("exam.next")}
          </Button>
          <div class="text-xs text-muted-foreground">
            {move || t("common.correct-label")} <span class="tabular-nums text-foreground">{move || correct.get()}</span>
            {move || t("common.wrong-label")} <span class="tabular-nums text-foreground">{move || wrong.get()}</span>
          </div>
        </div>
      </div>
    </section>
  }
}
