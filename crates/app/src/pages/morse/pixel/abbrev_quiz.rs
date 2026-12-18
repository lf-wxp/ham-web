use ham_web_core::cw_op::CW_ABBREVIATIONS;
use leptos::prelude::*;

use super::super::drills::use_abbrev;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::ui::{Button, Variant};

/// CW 缩语速答：给出缩语，从四个含义中选出正确项。
#[component]
pub(super) fn AbbrevQuiz() -> impl IntoView {
  let drill = use_abbrev();
  let quiz = drill.quiz;

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("morse.abbreviation-quiz")}</h2>
      <div class="space-y-4 p-4">
        <div class=crate::kit::tile_class("flex flex-col items-center gap-3 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("morse.what-does-this-abbreviation")}</div>
          <div class="font-mono text-4xl tabular-nums text-primary">
            {move || CW_ABBREVIATIONS[drill.pick.get().answer].0}
          </div>
          <div class="grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
            {move || {
              drill.pick
                .get()
                .options
                .into_iter()
                .map(|idx| {
                  let meaning = CW_ABBREVIATIONS[idx].1;
                  view! {
                    <button
                      type="button"
                      disabled=move || drill.feedback.get().is_some()
                      on:click=move |_| drill.choose.run(idx)
                      class=crate::kit::card_class_with("inline-flex min-h-10 items-center justify-center px-3 py-2 text-sm transition duration-(--motion-normal) ease-out hover:border-primary/40 hover:bg-accent hover:text-accent-foreground")
                    >
                      {move || kt_tracked(meaning)}
                    </button>
                  }
                })
                .collect_view()
            }}
          </div>
          <div class="min-h-5 text-sm" aria-live="polite">
            {move || {
              drill.feedback.get().map(|ok| {
                if ok {
                  view! {
                    <span class="inline-flex items-center gap-1.5 text-win-text animate-in fade-in duration-(--motion-normal)">{move || t("learning.correct")}</span>
                  }
                  .into_any()
                } else {
                  let ans = drill.pick.get().answer;
                  view! {
                    <span class="text-hp-text">{move || tf("common.the-answer-is", &[&kt_tracked(CW_ABBREVIATIONS[ans].1)])}</span>
                  }
                  .into_any()
                }
              })
            }}
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>
            {move || t("common.correct-label")} <span class="tabular-nums text-foreground">{move || quiz.with(|q| q.correct)}</span>
          </span>
          <span>
            {move || t("morse.wrong")} <span class="tabular-nums text-foreground">{move || quiz.with(|q| q.wrong)}</span>
          </span>
          <Button
            variant=Variant::Outline
            class="h-10"
            on_click=drill.next
          >{move || t("exam.next")}</Button>
        </div>
      </div>
    </section>
  }
}
