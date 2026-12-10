//! 练习的题面屏：内凹底 + 小标签 + 一行题面（大号 Q 码或一段释义）。
//!
//! 两种排法由内容决定：有 `code` 时居中、34px 等宽行动色读数；有 `text` 时左对齐、
//! 12px 正文。两者都不截断 —— 释义最长 63 字，在窄栏里自然换行。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 题面屏。
#[component]
pub fn ModernDrillPrompt(
  /// 题面上方的小标签（「这个 Q 简语的含义是？」）。
  #[prop(into)]
  label: TextValue,
  /// 大号等宽题面（Q 码）。与 `text` 二选一。
  #[prop(optional, into)]
  code: Option<TextValue>,
  /// 正文题面（释义）。与 `code` 二选一。
  #[prop(optional, into)]
  text: Option<TextValue>,
) -> impl IntoView {
  let layout = if code.is_some() { "center" } else { "start" };
  view! {
    <div class="md-drill-prompt" data-layout=layout>
      <span class="md-label">{move || label.get()}</span>
      {code
        .map(|c| view! { <strong class="md-drill-prompt-code">{move || c.get()}</strong> })}
      {text
        .map(|t| view! { <p class="md-drill-prompt-text">{move || t.get()}</p> })}
    </div>
  }
}
