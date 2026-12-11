//! 一条判读行：题号 / 三态标签 / J 码 · P 码 / 收藏 / 题干 / 选项对照 / 答案 / 解析。
//!
//! 答对行压缩（选项一行内联），答错与未作答行展开（选项两列对照 + 行首左轨）。
//! 收藏写入 `bookmarks`（沿用 `store::toggle_bookmark`，静默切换）；
//! 解析是 `ExplanationCard` 的行内紧凑档：默认收起、首次展开才构建、题库现版优先。

use ham_web_core::exam_review::{ReviewItem, ReviewOutcome};
use ham_web_core::explanation_index::ExplanationIndex;
use leptos::prelude::*;

use crate::components::common::ExplanationCard;
use crate::data;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::store;
use crate::ui::{Badge, BadgeTone, ChipToggle, TextValue};

use super::options::ReviewOptions;

/// 一条判读行。
#[component]
pub(super) fn ReviewQuestionRow(
  /// 全卷题序（1 起）。
  number: usize,
  item: ReviewItem,
  fresh: RwSignal<ExplanationIndex>,
) -> impl IntoView {
  // 三态只读 core 的 `outcome()`：状态轨、徽标语气、徽标文案与答案色从同一份结论派生。
  let outcome = item.outcome();
  let ok = outcome == ReviewOutcome::Correct;
  let blank = outcome == ReviewOutcome::Blank;
  let (state, badge_tone, badge_key, given_class) = match outcome {
    ReviewOutcome::Correct => (
      "right",
      BadgeTone::Green,
      "exam.correct-label",
      "md-review-ans-ok",
    ),
    ReviewOutcome::Wrong => (
      "wrong",
      BadgeTone::Danger,
      "exam.wrong-label",
      "md-review-ans-bad",
    ),
    ReviewOutcome::Blank => (
      "blank",
      BadgeTone::Warn,
      "exam.unanswered",
      "md-review-ans-blank",
    ),
  };

  // 收藏：快照的 stable id 是 key，刷新 / 重新进入页面仍保留。
  let item_id = item.id.clone();
  let marked = RwSignal::new(store::is_bookmarked(&item_id));
  // 无障碍名跟着可见文字走（「收藏」/「已收藏」都包含在名字里，WCAG 2.5.3）。
  let bookmark_label = Signal::derive(move || {
    let key = if marked.get() {
      "exam.review-bookmarked-for"
    } else {
      "exam.review-bookmark-for"
    };
    tf(key, &[&number.to_string()])
  });
  let bookmark_title = Signal::derive(move || {
    if marked.get() {
      t("exam.remove-bookmark")
    } else {
      t("exam.bookmark-this-question")
    }
  });
  // 一页 10 行、10 个同名「答案解析」：切换键的无障碍名补上题号，读屏才能区分目标。
  let explanation_label = TextValue::from(Signal::derive(move || {
    tf("exam.review-explanation-for", &[&number.to_string()])
  }));

  let explanation = data::review_explanation(fresh.read_only(), item.clone());
  let (code, code_empty) = if item.code.is_empty() {
    ("—".to_owned(), true)
  } else {
    (item.code.clone(), false)
  };
  let (category, category_empty) = if item.category.is_empty() {
    ("—".to_owned(), true)
  } else {
    (item.category.clone(), false)
  };
  let given = if blank {
    "—".to_owned()
  } else {
    item.given.join("、")
  };
  let answer_text = item.answer.join("、");
  let options = item.options.clone();
  let answer = item.answer.clone();
  let given_letters = item.given.clone();
  let question = item.question.clone();

  view! {
    <li class="md-review-q" data-state=state>
      <div class="md-review-q-head">
        <span class="md-review-q-index" aria-hidden="true">{format!("{number:02}")}</span>
        <span class="sr-only">{move || tf("exam.question-number", &[&number.to_string()])}</span>
        <Badge tone=badge_tone>{move || t(badge_key)}</Badge>
        <span class="md-review-q-code">
          {code}
          {code_empty
            .then(|| view! { <span class="sr-only">{move || t("rpg.dex-no-code")}</span> })}
        </span>
        <span class="md-review-q-sep" aria-hidden="true">"·"</span>
        <span class="md-review-q-code">
          {category}
          {category_empty
            .then(|| view! { <span class="sr-only">{move || t("exam.review-no-category")}</span> })}
        </span>
        <ChipToggle
          active=marked
          on_change=Callback::new(move |_| marked.set(store::toggle_bookmark(&item_id)))
          aria_label=bookmark_label
          title=bookmark_title
        >
          <ModernIcon kind=MIcon::Bookmark />
          {move || if marked.get() { t("exam.bookmarked") } else { t("exam.bookmark") }}
        </ChipToggle>
      </div>
      <p class="md-review-q-stem">{question}</p>
      <ReviewOptions options=options answer=answer given=given_letters compact=ok />
      <div class="md-review-q-answer">
        <span>
          <span class="md-review-ans-label">{move || t("exam.correct-answer")}</span>
          " "
          <b class="md-review-ans-ok">{answer_text}</b>
        </span>
        <span>
          <span class="md-review-ans-label">{move || t("exam.your-answer-2")}</span>
          " "
          <b class=given_class>{given}</b>
        </span>
        <ExplanationCard explanation=explanation inline=true aria_label=explanation_label />
      </div>
    </li>
  }
}
