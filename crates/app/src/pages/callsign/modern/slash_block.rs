//! 04 参考台账的 D 块：斜杠后缀（7 行 = token + 含义 + 示例）。
//!
//! token 与示例走等宽，含义逐字从 `SLASH_SUFFIXES` 取并经知识库词典翻译。

use ham_web_core::callsign::SLASH_SUFFIXES;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SlashBlock() -> impl IntoView {
  let rows = SLASH_SUFFIXES
    .iter()
    .map(|&(token, meaning, example)| {
      view! {
        <div class="md-cls-slash-row">
          <span class="md-cls-slash-token md-mono">{token}</span>
          <span class="md-cls-slash-meaning">{move || kt_tracked(meaning)}</span>
          <span class="md-cls-slash-ex md-mono">{example}</span>
        </div>
      }
    })
    .collect_view();
  let count = format!("{:02}", SLASH_SUFFIXES.len());

  view! {
    <div class="md-cls-atlas-block">
      <div class="md-cls-atlas-head">
        <span class="md-cls-atlas-name">
          <b class="md-cls-atlas-letter md-mono">"D"</b>
          <span>"·"</span>
          {move || t("radio.slash-suffix")}
        </span>
        <b class="md-mono">{count}</b>
      </div>
      {rows}
    </div>
  }
}
