use ham_web_core::glossary::GlossaryEntry;
use ham_web_core::qcode::{common_qcode_pool, qcode_question};
use leptos::prelude::*;

use crate::components::quiz_option::QuizOption;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::Button;
use crate::util::random;

/// Q 简语测验：给简语选含义。
#[component]
pub(super) fn QCodeQuiz(entries: &'static [GlossaryEntry]) -> impl IntoView {
  let question = RwSignal::new(String::new());
  let options = RwSignal::new(Vec::<String>::new());
  let answer = StoredValue::new(String::new());
  let feedback = RwSignal::new(None::<bool>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);

  let load_next = move || {
    let pool = common_qcode_pool(entries);
    let mut rng = random;
    if let Some(next) = qcode_question(&pool, &mut rng) {
      question.set(next.prompt);
      options.set(next.options);
      answer.set_value(next.answer);
    }
    feedback.set(None);
  };
  load_next();

  let judge = move |chosen: String| {
    let ok = chosen == answer.get_value();
    if ok {
      correct.update(|v| *v += 1);
    } else {
      wrong.update(|v| *v += 1);
    }
    feedback.set(Some(ok));
  };

  view! {
    <section class=crate::kit::card_class_with("mb-8")>
      <h2 class=crate::kit::card_title_class()>{move || t("knowledge.q-code-quiz")}</h2>
      <div class="space-y-4 p-4">
        <div class=crate::kit::tile_class("flex flex-col items-center gap-2 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("knowledge.what-does-this-q")}</div>
          <div class="font-mono text-3xl text-primary">{move || question.get()}</div>
        </div>
        <div class="grid gap-2 sm:grid-cols-2">
          {move || {
            options
              .get()
              .into_iter()
              .map(|opt| {
                let chosen = opt.clone();
                view! {
                  <QuizOption
                    class="text-left"
                    disabled=Signal::derive(move || feedback.get().is_some())
                    on_click=Callback::new(move |_| judge(chosen.clone()))
                  >
                    {move || kt_tracked(&opt)}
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
                      {move || t("exam.correct-answer-prefix")} {move || crate::data::kt_tracked(&answer.get_value())}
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
