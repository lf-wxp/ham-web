//! 现代风考试右栏：常驻的答题卡面板（设计板 `答题卡 / 10 × 4`）。
//!
//! 桌面档把答题卡从抽屉搬进右栏：考试中跳题是高频动作，每次开抽屉都会盖住题干。
//! 抽屉仍在（`ModernAnswerCard`），窄屏（<1024，右栏整列收起）与「只看错题 / 标记」的筛选在那里；
//! 这里的格子与抽屉共用 [`ModernAnswerCells`]，取数同走 `AnswerCardModel`。

use ham_web_core::answer_card::{AnswerCardFilter, Answers, Flags};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::components::exam::AnswerCardModel;
use crate::data::Questions;
use crate::i18n::t;
use crate::ui::Progress;

use super::ModernAnswerCells;

#[component]
pub fn ModernExamInspector(
  #[prop(into)] questions: Signal<Questions>,
  #[prop(into)] answers: Signal<Answers>,
  #[prop(into)] flags: Signal<Flags>,
  #[prop(into)] finished: Signal<bool>,
  #[prop(into)] current_index: Signal<usize>,
  #[prop(into)] jump_locked: Signal<bool>,
  on_jump: Callback<usize>,
) -> impl IntoView {
  let model = AnswerCardModel {
    questions,
    answers,
    flags,
    finished,
    // 右栏只画全量题目：筛选是抽屉里的动作，常驻面板跟着筛选变空会让人以为题丢了。
    filter: Signal::derive(|| AnswerCardFilter::All),
    current_index,
  };
  let percent = Signal::derive(move || {
    let total = model.total();
    if total == 0 {
      0
    } else {
      (model.answered_count() as f64 / total as f64 * 100.0).round() as i64
    }
  });

  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.answer-card"))
      meta=ViewFn::from(move || {
        view! {
          {move || {
            format!(
              "{} {} / {}",
              t("exam.answered"),
              model.answered_count(),
              model.total()
            )
          }}
        }
      })
    >
      <div class="p-3.5 space-y-3">
        <Progress
          value=percent
          label=Signal::derive(move || t("common.answering-progress"))
        />
        <ModernAnswerCells model=model jump_locked=jump_locked on_jump=on_jump />
        {move || {
          jump_locked
            .get()
            .then(|| view! { <p class="md-warn md-sm" role="note">{move || t("exam.answer-card-locked")}</p> })
        }}
        <ul class="md-legend">
          <li><span class="md-dot md-dot-answered"></span>{move || t("exam.answered")}</li>
          <li><span class="md-dot"></span>{move || t("exam.unanswered")}</li>
          <li><span class="md-dot md-dot-current"></span>{move || t("exam.current-question")}</li>
          {move || {
            (model.flagged_count() > 0)
              .then(|| view! { <li><span class="md-dot md-dot-flag"></span>{move || t("exam.flagged")}</li> })
          }}
        </ul>
      </div>
    </SectionCard>
  }
}
