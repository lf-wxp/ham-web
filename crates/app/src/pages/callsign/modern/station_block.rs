//! 04 参考台账的 B 块：中国台站类别（第二位，4 行 = 字母 + 类别 + 说明）。
//!
//! 原文逐字从 `STATION_TYPES` 取并经知识库词典翻译；字母范围是等宽代码。

use ham_web_core::callsign::STATION_TYPES;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn StationBlock() -> impl IntoView {
  let rows = STATION_TYPES
    .iter()
    .map(|&(letters, category, note)| {
      view! {
        <div class="md-cls-station-row">
          <span class="md-cls-station-letters md-mono">{move || kt_tracked(letters)}</span>
          <div class="md-cls-station-main">
            <b>{move || kt_tracked(category)}</b>
            <p>{move || kt_tracked(note)}</p>
          </div>
        </div>
      }
    })
    .collect_view();
  let count = format!("{:02}", STATION_TYPES.len());

  view! {
    <div class="md-cls-atlas-block">
      <div class="md-cls-atlas-head">
        <span class="md-cls-atlas-name">
          <b class="md-cls-atlas-letter md-mono">"B"</b>
          <span>"·"</span>
          {move || t("radio.chinese-station-class-second")}
        </span>
        <b class="md-mono">{count}</b>
      </div>
      {rows}
    </div>
  }
}
