use ham_web_core::reference;
use leptos::prelude::*;

use crate::components::quiz_option::QuizOption;
use crate::data;
use crate::i18n::{t, tf};
use crate::ui::Button;
use crate::util::random;

/// 呼号分区测验：给分区号（0–9）选对应地区。
#[component]
pub(super) fn CallAreaQuiz() -> impl IntoView {
  let question = RwSignal::new(String::new());
  let options = RwSignal::new(Vec::<String>::new());
  let answer = StoredValue::new(String::new());
  let feedback = RwSignal::new(None::<bool>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);

  let load_next = move || {
    let mut rng = random;
    if let Some(next) = reference::next_call_area_question(&mut rng) {
      question.set(next.digit.to_owned());
      options.set(next.options.into_iter().map(str::to_owned).collect());
      answer.set_value(next.answer.to_owned());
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
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("radio.zone-quiz")}</h2>
      <div class="space-y-4 p-4">
        <div class=crate::kit::tile_class("flex flex-col items-center gap-2 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("radio.which-region-does-this")}</div>
          <div class="font-mono text-3xl text-primary">{move || tf("common.zone", &[&(question.get()).to_string()])}</div>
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
                    {move || data::kt_tracked(&opt)}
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
                      {move || {
                        format!(
                          "{}{}",
                          t("exam.correct-answer-prefix"),
                          data::kt_tracked(&answer.get_value()),
                        )
                      }}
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
