//! 04 参考台账的 E 块：呼号规则（6 条，01–06 编号账本）。
//!
//! 编号只表示阅读顺序；原文逐字从 `CALLSIGN_RULES` 取并经知识库词典翻译。

use ham_web_core::callsign::CALLSIGN_RULES;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RulesBlock() -> impl IntoView {
  let rows = CALLSIGN_RULES
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      view! {
        <div class="md-cls-rule-row">
          <span class="md-cls-rule-no md-mono" aria-hidden="true">
            {format_ordinal(index)}
          </span>
          <p>{move || kt_tracked(text)}</p>
        </div>
      }
    })
    .collect_view();
  let count = format!("{:02}", CALLSIGN_RULES.len());

  view! {
    <div class="md-cls-rules">
      <div class="md-cls-atlas-head">
        <span class="md-cls-atlas-name">
          <b class="md-cls-atlas-letter md-mono">"E"</b>
          <span>"·"</span>
          {move || t("radio.callsign-rules")}
        </span>
        <b class="md-mono">{count}</b>
      </div>
      {rows}
    </div>
  }
}
