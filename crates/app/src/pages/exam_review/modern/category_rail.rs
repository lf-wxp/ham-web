//! 分类诊断（桌面左栏）：P 码 + 「对 / 未得分」构成条 + 对错读数。
//!
//! 顺序沿用 `ExamReview::by_category()`（错题数降序 → 题量降序 → 分类码）；
//! 分类是只读读数，不是筛选器。窄屏这一栏隐藏，同一份数据收进成绩面板的 Chip 行。

use ham_web_core::exam_review::CategoryReview;
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernPanel, ModernSplitBar, SplitPart, SplitTone};
use crate::ui::TextValue;

/// 分类诊断面板。
#[component]
pub(super) fn ReviewCategoryRail(cats: Vec<CategoryReview>) -> impl IntoView {
  let count = cats.len();
  view! {
    <ModernPanel
      title=TextValue::i18n("exam.review-categories")
      meta=TextValue::from(Signal::derive(move || {
        tf("exam.review-category-count", &[&count.to_string()])
      }))
    >
      <ul class="md-review-cats">
        {cats
          .into_iter()
          .map(|c| {
            let miss = c.total - c.correct;
            let wrong_text = tp(
              "common.wrong",
              miss as u32,
              &[&c.correct.to_string(), &c.total.to_string(), &miss.to_string()],
            );
            let (code, code_empty) = if c.code.is_empty() {
              ("—".to_owned(), true)
            } else {
              (c.code.clone(), false)
            };
            view! {
              <li class="md-review-cat">
                <span class="md-review-cat-code">
                  {code}
                  {code_empty
                    .then(|| view! { <span class="sr-only">{move || t("exam.review-no-category")}</span> })}
                </span>
                <ModernSplitBar parts=vec![
                  SplitPart::new(c.correct as f64, SplitTone::Green),
                  SplitPart::new(miss as f64, SplitTone::Danger),
                ] />
                <span class="md-review-cat-text">{wrong_text}</span>
              </li>
            }
          })
          .collect_view()}
      </ul>
      <p class="md-review-note md-review-cats-note">{move || t("exam.review-category-note")}</p>
    </ModernPanel>
  }
}
