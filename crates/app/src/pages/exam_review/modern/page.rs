//! 现代风考后复盘外壳：页头 + 判读台（成绩判读 → 分类诊断 / 逐题判读）。
//!
//! 无快照时页头只保留标题与 `LOCAL SAVE`，下面是空态面板；快照没有题目时走防御态，
//! 不画 `0 / 0` 与空判读带。

use ham_web_core::exam_review::{ExamReview, ReviewOutcome};
use ham_web_core::explanation_index::ExplanationIndex;
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::t;
use crate::icons::IconKind;
use crate::kit_modern::{MIcon, Verdict};
use crate::ui::{ButtonLink, Size, TextValue, Variant};
use crate::util::local_day;

use super::category_rail::ReviewCategoryRail;
use super::head::ReviewHead;
use super::question_panel::ReviewQuestionPanel;
use super::scorecard::ReviewScorecard;

/// 现代风考后复盘。
#[component]
pub(crate) fn ModernExamReview(
  review: Option<ExamReview>,
  fresh: RwSignal<ExplanationIndex>,
) -> impl IntoView {
  let Some(review) = review else {
    return view! {
      <div class="md-root">
        <div class="md-page">
          <ReviewHead />
          <EmptyState
            kicker=TextValue::i18n("exam.review-no-session")
            icon=IconKind::ClipboardList
            modern_icon=MIcon::Clipboard
            title=Signal::derive(move || t("exam.no-exam-to-review"))
            description=Signal::derive(move || t("exam.review-your-latest-mock"))
            action_text=Signal::derive(move || t("exam.take-a-mock-exam"))
            action_href="/exam"
          />
        </div>
      </div>
    }
    .into_any();
  };

  let total = review.total();
  let correct = review.correct_count();
  let answered = review.answered();
  let wrong = review.wrong_count();
  let blank = review.blank_count();
  let accuracy = review.accuracy_percent();
  let finished = local_day(review.finished_at_ms as f64);
  let bank = if review.bank.is_empty() {
    "—".to_owned()
  } else {
    review.bank.clone()
  };
  let cats = review.by_category();
  // 其余派生都借用 `review`，最后一步把题目整体移出，省掉一次整卷克隆。
  let items = review.items;
  // 三态结论来自 core 的 `ReviewItem::outcome()`：判读带与逐题行读同一份口径。
  let verdicts = items
    .iter()
    .map(|item| match item.outcome() {
      ReviewOutcome::Correct => Verdict::Right,
      ReviewOutcome::Wrong => Verdict::Wrong,
      ReviewOutcome::Blank => Verdict::Blank,
    })
    .collect::<Vec<_>>();

  // 快照里一道题都没有：损坏 / 异常快照的防御态，不画 0 / 0 与空判读带。
  if items.is_empty() {
    return view! {
      <div class="md-root">
        <div class="md-page">
          <ReviewHead bank=bank />
          <EmptyState
            kicker=TextValue::i18n("exam.review-empty-tag")
            modern_icon=MIcon::Clipboard
            title=Signal::derive(move || t("exam.review-empty-corrupt"))
            actions=ViewFn::from(move || {
              view! {
                <ButtonLink
                  href="/exam"
                  variant=Variant::Outline
                  size=Size::Default
                  class="mt-1"
                >
                  {move || t("exam.take-a-mock-exam")}
                </ButtonLink>
              }
            })
          />
        </div>
      </div>
    }
    .into_any();
  }

  view! {
    <div class="md-root">
      <div class="md-page">
        <ReviewHead bank=bank />
        <div class="md-review">
          <ReviewScorecard
            total=total
            correct=correct
            answered=answered
            wrong=wrong
            blank=blank
            accuracy=accuracy
            finished=finished
            cats=cats.clone()
            verdicts=verdicts
          />
          <div class="md-review-deck">
            <aside class="md-review-rail">
              <ReviewCategoryRail cats=cats />
            </aside>
            <div class="md-review-main">
              <ReviewQuestionPanel items=items fresh=fresh />
            </div>
          </div>
        </div>
      </div>
    </div>
  }
  .into_any()
}
