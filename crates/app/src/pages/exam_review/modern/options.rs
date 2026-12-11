//! 逐题的选项对照：答对行内联、答错 / 未答两列方块。
//!
//! 选项文本按快照原样展示：`split_option` 只拆出「单个大写字母 + 点号」的前缀，
//! 拆不出时整条原样显示，不猜字母。正确项绿、选错项红；颜色之外还有 ✓ / ✕
//! 图标与「你的选择」文字。

use ham_web_core::exam_review::split_option;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

/// 一题的选项对照。
#[component]
pub(super) fn ReviewOptions(
  /// 快照里的选项原文（形如 `A. 甲`）。
  options: Vec<String>,
  /// 正确答案字母。
  answer: Vec<String>,
  /// 用户作答字母（空 = 未作答）。
  given: Vec<String>,
  /// 答对行：选项压成一行内联文本；否则是两列对照块。
  compact: bool,
) -> impl IntoView {
  if compact {
    let last = options.len().saturating_sub(1);
    return view! {
      <div class="md-review-opts-inline">
        {options
          .iter()
          .enumerate()
          .map(|(index, raw)| {
            let (key, text) = split_option(raw);
            let is_answer = key.is_some_and(|k| answer.iter().any(|a| a == k));
            view! {
              <span class="md-review-opt-inline" data-state=if is_answer { "right" } else { "plain" }>
                {key.map(|k| view! { <b>{format!("{k}.")}</b> })}
                {text.to_owned()}
                {is_answer.then(|| view! { <ModernIcon kind=MIcon::Check /> })}
              </span>
              {(index < last)
                .then(|| view! { <span class="md-review-opt-sep" aria-hidden="true">"·"</span> })}
            }
          })
          .collect_view()}
      </div>
    }
    .into_any();
  }

  view! {
    <ul class="md-review-options">
      {options
        .iter()
        .map(|raw| {
          let (key, text) = split_option(raw);
          let is_answer = key.is_some_and(|k| answer.iter().any(|a| a == k));
          let is_given = key.is_some_and(|k| given.iter().any(|g| g == k));
          let state = if is_answer {
            "right"
          } else if is_given {
            "wrong"
          } else {
            "plain"
          };
          view! {
            <li class="md-review-opt" data-state=state>
              {key.map(|k| view! { <span class="md-review-opt-key">{k}</span> })}
              <span class="md-review-opt-text">{text.to_owned()}</span>
              {is_given
                .then(|| {
                  view! { <span class="md-review-opt-pick">{move || t("exam.review-your-choice")}</span> }
                })}
              <span class="md-review-opt-mark" aria-hidden="true">
                {if is_answer {
                  view! { <ModernIcon kind=MIcon::Check /> }.into_any()
                } else if is_given {
                  view! { <ModernIcon kind=MIcon::Close /> }.into_any()
                } else {
                  ().into_any()
                }}
              </span>
              {is_answer
                .then(|| {
                  view! { <span class="sr-only">{move || t("exam.correct-answer")}</span> }
                })}
            </li>
          }
        })
        .collect_view()}
    </ul>
  }
  .into_any()
}
