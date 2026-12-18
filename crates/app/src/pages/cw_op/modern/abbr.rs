//! 一条缩语：等宽代码 + 原文释义（译文由知识库词典提供）。

use ham_web_core::cw_op::meaning_of;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn CwAbbr(code: &'static str) -> impl IntoView {
  // 静态分组由单元测试保证每条 code 都在 `CW_ABBREVIATIONS` 里；数据漂移时直接暴露，不静默渲染空释义。
  let meaning = meaning_of(code).expect("CW phase code must exist in CW_ABBREVIATIONS");
  view! {
    <article class="md-cw-abbr" data-code=code>
      <span class="md-cw-code md-mono">{code}</span>
      <p class="md-cw-meaning">{move || kt_tracked(meaning)}</p>
    </article>
  }
}
