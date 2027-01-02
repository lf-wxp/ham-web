//! 04 参考台账的 C 块：中国呼号分区（10 格 = 分区号 + 地区 + 示例）。
//!
//! 10 格铺成数字栅格，窄屏 2 列；原文逐字从 `CALL_AREA_TABLE` 取并经知识库词典翻译。

use ham_web_core::callsign::CALL_AREA_TABLE;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AreaBlock() -> impl IntoView {
  let cells = CALL_AREA_TABLE
    .iter()
    .map(|&(digit, regions, example)| {
      view! {
        <div class="md-cls-area-cell">
          <span class="md-cls-area-digit md-mono">{digit}</span>
          <div class="md-cls-area-main">
            <span class="md-cls-area-regions">{move || kt_tracked(regions)}</span>
            <span class="md-cls-area-ex md-mono">{example}</span>
          </div>
        </div>
      }
    })
    .collect_view();
  let count = format!("{:02}", CALL_AREA_TABLE.len());

  view! {
    <div class="md-cls-atlas-block">
      <div class="md-cls-atlas-head">
        <span class="md-cls-atlas-name">
          <b class="md-cls-atlas-letter md-mono">"C"</b>
          <span>"·"</span>
          {move || t("radio.call-area-table")}
        </span>
        <b class="md-mono">{count}</b>
      </div>
      <div class="md-cls-area-grid">{cells}</div>
    </div>
  }
}
