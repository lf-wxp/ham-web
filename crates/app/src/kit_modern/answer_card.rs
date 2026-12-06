//! 现代风答题卡抽屉：右侧滑出、筛选胶囊、方格网格、图例。
//!
//! 与像素版 `components/exam/answer_card_sheet.rs` 同一份入参，且**共用同一个取数模型**
//! （`AnswerCardModel`，判定在 core 的 `answer_card`，有单测）：筛选、跳转、计数、格子的
//! 无障碍名都不在这里写第二遍。抽屉只画外壳（筛选 / 跳转 / 图例），格子由
//! [`ModernAnswerCells`](super::ModernAnswerCells) 画 —— 考试页右栏的常驻面板共用同一份。

use ham_web_core::answer_card::{AnswerCardFilter, Answers, Flags, Jump};
use leptos::prelude::*;

use crate::components::exam::AnswerCardModel;
use crate::data::Questions;
use crate::i18n::t;
use crate::ui::{Button, Chip, ChipGroup, CloseButton, Sheet, Size, Variant};

use super::ModernAnswerCells;

#[component]
pub fn ModernAnswerCard(
  open: RwSignal<bool>,
  #[prop(into)] questions: Signal<Questions>,
  #[prop(into)] answers: Signal<Answers>,
  #[prop(into)] flags: Signal<Flags>,
  #[prop(into)] finished: Signal<bool>,
  #[prop(into)] filter: Signal<AnswerCardFilter>,
  on_change_filter: Callback<AnswerCardFilter>,
  on_jump: Callback<usize>,
  #[prop(into)] current_index: Signal<usize>,
  #[prop(optional, into)] jump_locked: Signal<bool>,
) -> impl IntoView {
  let model = AnswerCardModel {
    questions,
    answers,
    flags,
    finished,
    filter,
    current_index,
  };

  let jump = move |kind: Jump| {
    if let Some(i) = model.jump_target(kind) {
      on_jump.run(i);
      open.set(false);
    }
  };

  view! {
    <Sheet
      open=open
      aria_label=Signal::derive(move || t("exam.answer-card"))
      panel_class="md-sheet-wide"
      show_close=false
    >
      <div class="md-sheet-head">
        <div class="flex flex-col gap-0.5">
          <span class="md-h2">{move || t("exam.answer-card")}</span>
          <span class="md-muted md-sm">
            {move || t("exam.answered-summary")} " " {move || model.answered_count()} " / "
            {move || model.total()} " · " {move || t("exam.flag")} " "
            {move || model.flagged_count()}
          </span>
        </div>
        <CloseButton on_click=Callback::new(move |()| open.set(false)) />
      </div>

      <div class="md-sheet-body space-y-3 pt-3">
        <div class="md-chip-row">
          <ChipGroup
            value=Signal::derive(move || filter.get().as_str().to_owned())
            on_change=Callback::new(move |v: String| {
              if let Some(f) = AnswerCardFilter::parse(&v) {
                on_change_filter.run(f);
              }
            })
            aria_label=Signal::derive(move || t("exam.current-filter"))
          >
            <Chip value="all">{move || t("exam.all")}</Chip>
            <Chip value="unanswered">{move || t("exam.unanswered-filter")}</Chip>
            <Chip value="flagged">{move || t("exam.flag")}</Chip>
          </ChipGroup>
        </div>

        {move || {
          jump_locked
            .get()
            .then(|| view! { <p class="md-warn" role="note">{move || t("exam.answer-card-locked")}</p> })
        }}

        // 跳转是**动作**不是筛选：用 ghost / 描边按钮，和上面的筛选胶囊保持视觉区分。
        // 点动作后关抽屉是预期（要跳过去看题）；筛选只换格子，不关抽屉。
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="md-sm md-muted">{move || t("exam.tap-a-number-to")}</span>
          <div class="flex flex-wrap items-center gap-2">
            <Button
              variant=Variant::Outline
              size=Size::Compact
              disabled=jump_locked
              on_click=Callback::new(move |_| jump(Jump::FirstUnanswered))
            >
              {move || t("exam.first-unanswered")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Compact
              disabled=jump_locked
              on_click=Callback::new(move |_| jump(Jump::NextUnanswered))
            >
              {move || t("exam.next-unanswered")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Compact
              disabled=jump_locked
              on_click=Callback::new(move |_| jump(Jump::NextFlagged))
            >
              {move || t("exam.next-flagged")}
            </Button>
          </div>
        </div>

        <ModernAnswerCells
          model=model
          jump_locked=jump_locked
          on_jump=Callback::new(move |i| {
            on_jump.run(i);
            open.set(false);
          })
        />

        <ul class="md-legend">
          <li><span class="md-dot md-dot-answered"></span>{move || t("exam.answered")}</li>
          <li><span class="md-dot"></span>{move || t("exam.unanswered")}</li>
          <li><span class="md-dot md-dot-current"></span>{move || t("exam.current-question")}</li>
          <li><span class="md-dot md-dot-flag"></span>{move || t("exam.flagged")}</li>
          {move || {
            finished
              .get()
              .then(|| {
                view! {
                  <li><span class="md-dot md-dot-right">"✓"</span>{move || t("exam.correct-label")}</li>
                  <li><span class="md-dot md-dot-wrong">"✗"</span>{move || t("exam.wrong-label")}</li>
                }
              })
          }}
        </ul>
      </div>
    </Sheet>
  }
}
