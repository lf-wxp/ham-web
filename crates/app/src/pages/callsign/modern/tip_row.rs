//! 一条用法：编号 + 正文（核心原文里的反引号代码片段走等宽）+ 短标签。
//!
//! 原文逐字从 `CALLSIGN_TIPS` 取并经知识库词典翻译；编号只表示阅读顺序。

use ham_web_core::callsign::CALLSIGN_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{core_line, tip_tag, tip_tone};

#[component]
pub(super) fn TipRow(index: usize) -> impl IntoView {
  let text = CALLSIGN_TIPS.get(index).copied().unwrap_or("");
  let tone = tip_tone(index);
  view! {
    <li class="md-cls-tip-row" data-tone=tone>
      <span class="md-cls-tip-no md-mono" aria-hidden="true">
        {format_ordinal(index)}
      </span>
      <p class="md-cls-tip-text">
        {move || {
          let line = core_line(text);
          let parts: Vec<AnyView> = line
            .split('`')
            .enumerate()
            .map(|(part_index, part)| {
              if part_index % 2 == 1 {
                view! { <code class="md-cls-tip-code md-mono">{part.to_owned()}</code> }.into_any()
              } else {
                view! { {part.to_owned()} }.into_any()
              }
            })
            .collect();
          parts
        }}
      </p>
      <span class="md-cls-tip-tag md-mono">{move || tip_tag(index)}</span>
    </li>
  }
}
