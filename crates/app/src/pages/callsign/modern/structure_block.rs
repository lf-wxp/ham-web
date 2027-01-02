//! 04 参考台账的 A 块：呼号结构（5 行 = 部位 + 规则 + 示例）。
//!
//! 原文逐字从 `CALLSIGN_STRUCTURE` 取并经知识库词典翻译；示例字符是等宽代码。

use ham_web_core::callsign::CALLSIGN_STRUCTURE;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn StructureBlock() -> impl IntoView {
  let rows = CALLSIGN_STRUCTURE
    .iter()
    .map(|&(part, rule, example)| {
      view! {
        <div class="md-cls-structure-row">
          <span class="md-cls-structure-part">{move || kt_tracked(part)}</span>
          <p class="md-cls-structure-rule">{move || kt_tracked(rule)}</p>
          <span class="md-cls-structure-ex md-mono">{example}</span>
        </div>
      }
    })
    .collect_view();
  let count = format!("{:02}", CALLSIGN_STRUCTURE.len());

  view! {
    <div class="md-cls-atlas-block">
      <div class="md-cls-atlas-head">
        <span class="md-cls-atlas-name">
          <b class="md-cls-atlas-letter md-mono">"A"</b>
          <span>"·"</span>
          {move || t("radio.callsign-structure")}
        </span>
        <b class="md-mono">{count}</b>
      </div>
      {rows}
    </div>
  }
}
