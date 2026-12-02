//! 现代风答题卡抽屉：右侧滑出、筛选胶囊、方格网格、图例。
//!
//! 与像素版 `components/exam/answer_card_sheet.rs` 同一份入参，且**共用同一个取数模型**
//! （`AnswerCardModel`，判定在 core 的 `answer_card`，有单测）：筛选、跳转、计数、格子的
//! 无障碍名都不在这里写第二遍。这里只把「方格 + 描边」换成圆角磁贴与色点。

use ham_web_core::answer_card::{AnswerCardFilter, Answers, Flags, Jump};
use leptos::prelude::*;

use crate::components::exam::{AnswerCardModel, cell_label};
use crate::data::Questions;
use crate::i18n::{t, tf};
use crate::ui::{Chip, ChipGroup, CloseButton, Sheet};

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

  let grid = move || {
    let locked = jump_locked.get();
    model
      .cells()
      .into_iter()
      .map(|cell| {
        let index = cell.index;
        let mut class = String::from("md-cell");
        if cell.answered {
          class.push_str(" md-cell-answered");
        }
        if cell.current {
          class.push_str(" md-cell-current");
        }
        if cell.flagged {
          class.push_str(" md-cell-flagged");
        }
        match cell.verdict {
          Some(true) => class.push_str(" md-cell-right"),
          Some(false) => class.push_str(" md-cell-wrong"),
          None => {}
        }
        if locked {
          class.push_str(" md-cell-locked");
        }
        view! {
          <button
            type="button"
            class=class
            aria-current=if cell.current { "true" } else { "false" }
            // 名字里带上已答 / 标记 / 对错：对错在格子上只有颜色，读屏全靠这个名字（与像素版同一个函数）。
            aria-label=cell_label(
              tf("exam.question-number", &[&cell.number().to_string()]),
              cell.answered,
              cell.flagged,
              cell.verdict,
            )
            disabled=locked
            on:click=move |_| {
              on_jump.run(index);
              open.set(false);
            }
          >
            <span class="md-cell-no">{cell.number()}</span>
            // 角标是装饰：状态已写进按钮的名字，`!` 不能再混进可见文本（否则名字不再包含可见文本）。
            {cell.flagged.then(|| view! { <span class="md-cell-flag" aria-hidden="true">"!"</span> })}
          </button>
        }
      })
      .collect_view()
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

      <div class="md-sheet-body">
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

        // 跳转是**动作**不是筛选：chip 外形但无 `aria-pressed`，是刻意的例外
        // （`Chip` / `ChipToggle` 都是选择语义，动作 chip 保持裸按钮）。
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="md-chip"
            disabled=move || jump_locked.get()
            on:click=move |_| jump(Jump::FirstUnanswered)
          >
            {move || t("exam.first-unanswered")}
          </button>
          <button
            type="button"
            class="md-chip"
            disabled=move || jump_locked.get()
            on:click=move |_| jump(Jump::NextUnanswered)
          >
            {move || t("exam.next-unanswered")}
          </button>
          <button
            type="button"
            class="md-chip"
            disabled=move || jump_locked.get()
            on:click=move |_| jump(Jump::NextFlagged)
          >
            {move || t("exam.next-flagged")}
          </button>
        </div>

        <div class="md-cell-grid">{grid}</div>

        <ul class="md-legend">
          <li><span class="md-dot md-dot-answered"></span>{move || t("exam.answered")}</li>
          <li><span class="md-dot"></span>{move || t("exam.unanswered")}</li>
          <li><span class="md-dot md-dot-current"></span>{move || t("exam.current-question")}</li>
          <li><span class="md-dot md-dot-flag">"!"</span>{move || t("exam.flagged")}</li>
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
