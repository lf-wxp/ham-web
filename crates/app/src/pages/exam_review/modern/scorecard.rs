//! 成绩判读：正确率大读数 + 已答 / 未得分 / 未作答三格 + 交卷时间 + 全卷判读带。
//!
//! 判读带只回答「错题在整卷上的分布」，分类诊断回答「错在哪些知识点」，
//! 逐题列表回答「具体错在哪」—— 三者不重复。题数不足 `TAPE_MIN_TOTAL` 时不画判读带
//! （几个格子的「分布」没有意义），只保留读数与图例文字。

use ham_web_core::exam_review::CategoryReview;
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernAnswerTape, ModernPanel, ModernTile, Verdict};
use crate::ui::TextValue;

/// 题量达到这个数才画判读带：几个格子的「分布」没有意义，只保留读数与图例文字。
const TAPE_MIN_TOTAL: usize = 20;

/// 成绩判读面板。
#[component]
pub(super) fn ReviewScorecard(
  total: usize,
  correct: usize,
  answered: usize,
  /// 答错（作答了但不对）题数，不含未作答。
  wrong: usize,
  /// 未作答题数。
  blank: usize,
  /// 正确率（整数百分比，口径见 `ExamReview::accuracy_percent`）。
  accuracy: usize,
  /// 交卷日期（已本地化）。
  finished: String,
  cats: Vec<CategoryReview>,
  verdicts: Vec<Verdict>,
) -> impl IntoView {
  // 「未得分」= 总题数 − 答对，含未作答（空答按未得分计）。
  let unscored = total - correct;
  let tape_label = Signal::derive(move || {
    tf(
      "exam.review-tape-aria",
      &[
        &total.to_string(),
        &correct.to_string(),
        &wrong.to_string(),
        &blank.to_string(),
      ],
    )
  });
  let finished_label = Signal::derive(move || tf("common.submitted-at", &[&finished]));

  view! {
    <ModernPanel
      title=TextValue::i18n("exam.review-scorecard")
      meta=TextValue::i18n("rpg.local-data")
    >
      <div class="md-review-score">
        <div class="md-review-score-main">
          <span class="md-label">{move || t("learning.accuracy")}</span>
          <div class="md-review-score-value">
            {accuracy}<span>"%"</span>
          </div>
          <div class="md-review-score-sub">
            {move || t("exam.correct-summary")}
            " "
            <b class="tabular-nums">{correct}</b>
            " / "
            {total}
          </div>
        </div>
        <div class="md-review-score-side">
          <div class="md-review-readouts">
            <ModernTile
              large=true
              label=Signal::derive(move || t("exam.answered-summary"))
              value=Signal::derive(move || answered.to_string())
              note=Signal::derive(move || format!("/ {total}"))
            />
            <ModernTile
              large=true
              label=Signal::derive(move || t("exam.review-unscored"))
              value=Signal::derive(move || unscored.to_string())
            />
            <ModernTile
              large=true
              label=Signal::derive(move || t("exam.unanswered"))
              value=Signal::derive(move || blank.to_string())
            />
          </div>
          <div class="md-review-meta">{move || finished_label.get()}</div>
          <p class="md-review-note">{move || t("exam.review-unscored-note")}</p>
        </div>
      </div>
      <div class="md-review-tape-wrap">
        {(total >= TAPE_MIN_TOTAL)
          .then(|| view! { <ModernAnswerTape verdicts=verdicts label=tape_label /> })}
        <div class="md-review-legend">
          <span>
            <i class="md-review-dot" data-state="right" aria-hidden="true"></i>
            {move || t("exam.correct-summary")}
            " "
            {correct}
          </span>
          <span>
            <i class="md-review-dot" data-state="wrong" aria-hidden="true"></i>
            {move || t("learning.wrong")}
            " "
            {wrong}
          </span>
          <span>
            <i class="md-review-dot" data-state="blank" aria-hidden="true"></i>
            {move || t("exam.unanswered")}
            " "
            {blank}
          </span>
        </div>
      </div>
      <div class="md-review-score-cats">
        <span class="md-label">{move || t("exam.review-categories")}</span>
        // 窄屏左栏隐藏后，这一行是分类读数的唯一通道；横滚容器必须可聚焦，键盘用户
        // 才能用方向键滚到被裁掉的分类（与 `ui::Table` / `ScrollRegion` 同一约定）。
        <div
          class="md-review-score-chips"
          role="list"
          tabindex="0"
          aria-label=move || t("exam.review-categories")
        >
          {cats
            .into_iter()
            .map(|c| {
              let miss = c.total - c.correct;
              let tone = if miss > 0 { "wrong" } else { "ok" };
              let label = tp("exam.review-wrong-count", miss as u32, &[&miss.to_string()]);
              let code = if c.code.is_empty() {
                "—".to_owned()
              } else {
                c.code.clone()
              };
              view! {
                <span class="md-review-cat-chip" role="listitem" data-tone=tone>
                  {code}
                  " · "
                  {label}
                </span>
              }
            })
            .collect_view()}
        </div>
      </div>
    </ModernPanel>
  }
}
