//! 05 / 05 奖状条：68px IOTA 圆印 + 原文整句 + 「门槛 / 规定数量」「结果 / 奖状 + 奖牌」
//! 两格读数。
//!
//! 术语与说明逐字取自 `IOTA_CONCEPTS[4]`；门槛 / 结果只从原文摘词，**不给具体数量**
//! （个人进度与 `IOTA_TARGET` 属于日志页，这里不读也不画）。

use ham_web_core::iota::{IOTA_AWARD_READS, IOTA_CONCEPTS};
use leptos::prelude::*;

use super::labels::{award_read_text, concept_no_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn IotaAwardStrip() -> impl IntoView {
  let (term, desc) = IOTA_CONCEPTS[4];
  view! {
    <div class="md-iota-award" data-tone="gold">
      <div class="md-iota-award-seal" aria-hidden="true">
        <b>"IOTA"</b>
        <i>"AWARD"</i>
      </div>
      <div class="md-iota-award-main">
        <span class="md-iota-concept-no md-mono">{concept_no_text(4)}</span>
        <h3>{move || kt_tracked(term)}</h3>
        <p>{move || kt_tracked(desc)}</p>
      </div>
      <dl class="md-iota-award-read">
        {IOTA_AWARD_READS
          .iter()
          .map(|&(label, value)| {
            view! {
              <div>
                <dt>{move || award_read_text(label)}</dt>
                <dd>{move || award_read_text(value)}</dd>
              </div>
            }
          })
          .collect_view()}
      </dl>
    </div>
  }
}
