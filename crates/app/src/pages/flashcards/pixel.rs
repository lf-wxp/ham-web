//! 像素风闪卡刷题：保留旧版单列（页头 + 进度小字 + 题卡 + 两粒按钮）。
//!
//! 与现代风共用 [`super::state::FlashState`]；这里的 DOM 与文案是像素风的既有契约
//! （`study_modes.spec.ts` / `swipe.spec.ts` 守着），不跟现代风一起改版。

use ham_web_core::Bank;
use leptos::prelude::*;

use super::state::FlashState;
use crate::components::common::{ExplanationCard, PageContainer, PageHeader};
use crate::components::question_card::QuestionCard;
use crate::i18n::{bank_class, t};
use crate::ui::{Button, Chip, ChipGroup, Size, Variant};

#[component]
pub(super) fn PixelFlashcardsPage(state: FlashState) -> impl IntoView {
  // 看过答案后右划「会」、左划「不会」；未看答案时左划跳过
  let (swipe_start, swipe_end) = crate::gesture::swipe_handlers(Callback::new(move |s| {
    match (state.revealed.get_untracked(), s) {
      (true, crate::gesture::Swipe::Right) => state.mark.run(true),
      (true, crate::gesture::Swipe::Left) => state.mark.run(false),
      (false, crate::gesture::Swipe::Left) => state.skip.run(()),
      (false, crate::gesture::Swipe::Right) => state.reveal.run(()),
    }
  }));

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.flashcards")
        subtitle=move || t("exam.quick-review-self-rate")
        actions=ViewFn::from(move || {
          view! {
            <ChipGroup
              value=Signal::derive(move || state.bank.get().as_str().to_string())
              on_change=Callback::new(move |v: String| {
                if let Ok(b) = v.parse::<Bank>() {
                  state.switch_bank.run(b);
                }
              })
              aria_label=Signal::derive(move || t("exam.bank-class"))
            >
              {Bank::ALL
                .into_iter()
                .map(|b| {
                  let label = view! { {move || bank_class(b.as_str())} }.into_any();
                  view! { <Chip value=b.as_str().to_string()>{label}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          }
        })
      />

      <PageContainer class="space-y-4">
        {move || {
          if state.loading.get() {
            view! {
              <div class="px-4 py-6">
                <crate::components::common::LoadingBlock
                  label=Signal::derive(move || t("exam.loading-questions-u-2026"))
                />
              </div>
            }
              .into_any()
          } else if state.finished.get() {
            let total = state.known.get() + state.unknown.get() + state.skipped.get();
            view! {
              <div class=crate::kit::card_class_with("px-4 py-10 text-center")>
                <div class="text-lg">{move || t("exam.round-complete")}</div>
                <div class="mt-2 text-sm text-muted-foreground">
                  {t("exam.total")} {total} {move || t("exam.questions-know")} <span class="text-win-text">{state.known.get()}</span>
                  {move || t("exam.don-t-know")} <span class="text-hp-text">{state.unknown.get()}</span>
                  {move || {
                    (state.skipped.get() > 0).then(|| {
                      view! { <span>{move || t("exam.skipped")} <span class="text-muted-foreground">{state.skipped.get()}</span></span> }
                    })
                  }}
                </div>
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  class="mt-5"
                  on_click=Callback::new(move |_| state.reload.run(()))
                >
                  {move || t("exam.another-round")}
                </Button>
              </div>
            }
            .into_any()
          } else {
            let index = state.current.get();
            let Some(q) = state.questions.get_untracked().get(index).cloned() else {
              return view! { <div></div> }.into_any();
            };
            let total = state.questions.get_untracked().len();
            view! {
              <div on:touchstart=swipe_start on:touchend=swipe_end class="space-y-3">
                <div class="flex items-center justify-between text-xs text-muted-foreground">
                  <span class="ml-auto">{move || t("exam.know")} <span class="text-win-text">{state.known.get()}</span> {move || t("exam.don-t-know")} <span class="text-hp-text">{state.unknown.get()}</span></span>
                </div>
                <QuestionCard
                  index=index
                  total=total
                  question=q.clone()
                  selected=Signal::stored(Vec::<String>::new())
                  on_change=Callback::new(|_: Vec<String>| {})
                  show_answer=state.revealed
                  read_only=Signal::stored(true)
                  reveal_unanswered=true
                  hide_options=true
                  bank=Some(state.bank.get_untracked())
                  explanation=Some(Signal::stored(q.explanation.clone()))
                />
                // 条件必须各包一层闭包：直接写 `revealed.get()` 会让外层视图闭包订阅它，
                // 揭晓时整张题卡连同按钮一起重建（动画重放、键盘焦点丢失）。
                {move || {
                  (!state.revealed.get())
                    .then(|| {
                      view! {
                        <p class="text-xs text-muted-foreground">{move || t("exam.think-of-the-answer")}</p>
                      }
                    })
                }}
                {let expl = q.explanation.clone(); move || {
                  state.revealed.get().then(|| view! { <ExplanationCard explanation=expl.clone() /> })
                }}

                <div class="flex items-center gap-2">
                  {move || {
                    if state.revealed.get() {
                      view! {
                        <Button
                          variant=Variant::Default
                          size=Size::Default
                          on_click=Callback::new(move |_| state.mark.run(true))
                        >
                          {move || t("learning.know-it")}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Default
                          on_click=Callback::new(move |_| state.mark.run(false))
                        >
                          {move || t("learning.don-t-know-mark")}
                        </Button>
                      }
                      .into_any()
                    } else {
                      view! {
                        <Button
                          variant=Variant::Default
                          size=Size::Default
                          on_click=Callback::new(move |_| state.reveal.run(()))
                        >
                          {move || t("learning.show-answer")}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Default
                          on_click=Callback::new(move |_| state.skip.run(()))
                        >
                          {move || t("exam.skip")}
                        </Button>
                      }
                      .into_any()
                    }
                  }}
                </div>
              </div>
            }
            .into_any()
          }
        }}
      </PageContainer>
    </div>
  }
}
