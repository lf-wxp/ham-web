//! 闪卡快速刷题：看题 → 心里想答案 → 显示答案 → 自评，适合考前高强度过题。

use ham_web_core::exam::shuffled;
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::components::common::{ExplanationCard, PageContainer, PageHeader};
use crate::components::question_card::QuestionCard;
use crate::data;
use crate::i18n::{bank_class, t};
use crate::ui::{Button, Chip, ChipGroup, Size, Variant};
use crate::util::random;
use crate::util::set_title;

#[component]
pub fn FlashcardsPage() -> impl IntoView {
  set_title("shell.flashcards");
  let modern = crate::kit::is_modern_at_mount();

  let bank = RwSignal::new(Bank::A);
  let questions = RwSignal::new(Vec::<QuestionItem>::new());
  let current = RwSignal::new(0usize);
  let revealed = RwSignal::new(false);
  let known = RwSignal::new(0usize);
  let unknown = RwSignal::new(0usize);
  let skipped = RwSignal::new(0usize);
  let loading = RwSignal::new(true);
  let finished = RwSignal::new(false);
  let generation = StoredValue::new(0u32);

  let load = move || {
    loading.set(true);
    finished.set(false);
    current.set(0);
    revealed.set(false);
    known.set(0);
    unknown.set(0);
    skipped.set(0);
    // 递增代次，丢弃过期请求的结果，避免快速切换题库时旧数据覆盖新数据。
    generation.update_value(|g| *g += 1);
    let current = generation.get_value();
    spawn_local(async move {
      let b = bank.get_untracked();
      let result = data::load_bank(None, b, false).await;
      if generation.try_get_value() != Some(current) {
        return;
      }
      if let Ok(qs) = result {
        let qs = shuffled(&qs, &mut random);
        questions.set(qs);
        crate::study::note_question_start();
      }
      loading.set(false);
    });
  };

  load();

  let reveal = move || revealed.set(true);

  // 前进到下一题（不计分，供「跳过」使用）。
  let advance = move || {
    let total = questions.get_untracked().len();
    if current.get_untracked() + 1 < total {
      current.update(|c| *c += 1);
      revealed.set(false);
      crate::study::note_question_start();
    } else {
      finished.set(true);
    }
  };

  let mark = move |ok: bool| {
    if let Some(q) = questions.with_untracked(|qs| qs.get(current.get_untracked()).cloned()) {
      crate::study::record_self_assess(&q, ok);
    }
    if ok {
      known.update(|c| *c += 1);
    } else {
      unknown.update(|c| *c += 1);
    }
    advance();
  };

  let skip = move || {
    skipped.update(|c| *c += 1);
    advance();
  };

  // 看过答案后右划「会」、左划「不会」；未看答案时左划跳过
  let (swipe_start, swipe_end) = crate::gesture::swipe_handlers(Callback::new(move |s| {
    match (revealed.get_untracked(), s) {
      (true, crate::gesture::Swipe::Right) => mark(true),
      (true, crate::gesture::Swipe::Left) => mark(false),
      (false, crate::gesture::Swipe::Left) => skip(),
      (false, crate::gesture::Swipe::Right) => reveal(),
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
              value=Signal::derive(move || bank.get().as_str().to_string())
              on_change=Callback::new(move |v: String| {
                if let Ok(b) = v.parse::<Bank>() {
                  bank.set(b);
                  load();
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
          if loading.get() {
            view! {
              <div class="px-4 py-6">
                <crate::components::common::LoadingBlock
                  label=Signal::derive(move || t("exam.loading-questions-u-2026"))
                />
              </div>
            }
              .into_any()
          } else if finished.get() {
            let total = known.get() + unknown.get() + skipped.get();
            view! {
              <div class=crate::kit::card_class_with("px-4 py-10 text-center")>
                <div class="text-lg">{move || t("exam.round-complete")}</div>
                <div class="mt-2 text-sm text-muted-foreground">
                  {t("exam.total")} {total} {move || t("exam.questions-know")} <span class="text-win-text">{known.get()}</span>
                  {move || t("exam.don-t-know")} <span class="text-hp-text">{unknown.get()}</span>
                  {move || {
                    (skipped.get() > 0).then(|| {
                      view! { <span>{move || t("exam.skipped")} <span class="text-muted-foreground">{skipped.get()}</span></span> }
                    })
                  }}
                </div>
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  class="mt-5"
                  on_click=Callback::new(move |_| load())
                >
                  {move || t("exam.another-round")}
                </Button>
              </div>
            }
            .into_any()
          } else {
            let Some(q) = questions.get_untracked().get(current.get()).cloned() else {
              return view! { <div></div> }.into_any();
            };
            let total = questions.get_untracked().len();
            view! {
              <div on:touchstart=swipe_start on:touchend=swipe_end class="space-y-3">
                <div class="flex items-center justify-between text-xs text-muted-foreground">
                  // 像素风卡头已经写着「第 N / M 题」；现代风卡头是 Q 读数，这里补上会话进度。
                  {modern
                    .then(|| {
                      view! {
                        <span>{move || t("exam.no")} <span class="text-foreground">{current.get() + 1}</span> {" / "} {total} {move || t("exam.questions")}</span>
                      }
                    })}
                  <span class="ml-auto">{move || t("exam.know")} <span class="text-win-text">{known.get()}</span> {move || t("exam.don-t-know")} <span class="text-hp-text">{unknown.get()}</span></span>
                </div>
                <QuestionCard
                  index=current.get()
                  total=total
                  question=q.clone()
                  selected=Signal::stored(Vec::<String>::new())
                  on_change=Callback::new(|_: Vec<String>| {})
                  show_answer=revealed
                  read_only=Signal::stored(true)
                  reveal_unanswered=true
                  hide_options=true
                  bank=Some(bank.get_untracked())
                  explanation=Some(Signal::stored(q.explanation.clone()))
                />
                // 条件必须各包一层闭包：直接写 `revealed.get()` 会让外层视图闭包订阅它，
                // 揭晓时整张题卡连同按钮一起重建（动画重放、键盘焦点丢失）。
                {move || {
                  (!revealed.get())
                    .then(|| {
                      view! {
                        <p class="text-xs text-muted-foreground">{move || t("exam.think-of-the-answer")}</p>
                      }
                    })
                }}
                // 现代风的结果卡由题卡统一渲染；像素风沿用可折叠的旧解析卡。
                {(!modern)
                  .then(|| {
                    let expl = q.explanation.clone();
                    view! {
                      {move || {
                        revealed.get().then(|| view! { <ExplanationCard explanation=expl.clone() /> })
                      }}
                    }
                  })}

                <div class="flex items-center gap-2">
                  {move || {
                    if revealed.get() {
                      view! {
                        <Button
                          variant=Variant::Default
                          size=Size::Default
                          on_click=Callback::new(move |_| mark(true))
                        >
                          {move || t("learning.know-it")}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Default
                          on_click=Callback::new(move |_| mark(false))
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
                          on_click=Callback::new(move |_| reveal())
                        >
                          {move || t("learning.show-answer")}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Default
                          on_click=Callback::new(move |_| skip())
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
