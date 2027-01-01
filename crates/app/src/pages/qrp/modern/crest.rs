//! 页头右栏功率读数卡（crest）：`POWER / 功率口径` 小标 + 5W 主读数 + 三条口径。
//!
//! 5 / 10 / 1 / 20 W 都由 `QRP_TIER_META` 的限值读数派生（按 key 定位：主读数取 `cw` 档、
//! 列表取 `ssb` / `qrpp` / `derate` 三档），不是实测值；`<720` 整卡隐藏（四档仍完整留在 01）。

use ham_web_core::qrp::{qrp_tier_amount, qrp_tier_index, qrp_tier_number};
use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn QrpCrest() -> impl IntoView {
  let number = qrp_tier_number(qrp_tier_index("cw"));
  let ssb = qrp_tier_amount(qrp_tier_index("ssb"));
  let qrpp = qrp_tier_amount(qrp_tier_index("qrpp"));
  let derate = qrp_tier_amount(qrp_tier_index("derate"));

  view! {
    <div class="md-qrp-crest" role="group" aria-label=Signal::derive(move || t("knowledge.qrp-crest-aria"))>
      <div class="md-qrp-crest-head">
        <span>{move || t("knowledge.qrp-crest-head")}</span>
        <span class="md-mono">"W"</span>
      </div>
      <div class="md-qrp-crest-main">
        <b class="md-mono">{number}</b>
        <span class="md-qrp-crest-unit md-mono">"W"</span>
        <i>{move || t("knowledge.qrp-crest-cw")}</i>
      </div>
      <ul class="md-qrp-crest-list">
        <li>
          <b class="md-mono">{ssb}</b>
          <span>{move || t("knowledge.qrp-crest-ssb")}</span>
        </li>
        <li>
          <b class="md-mono">{qrpp}</b>
          <span>{move || t("knowledge.qrp-crest-qrpp")}</span>
        </li>
        <li>
          <b class="md-mono">{derate}</b>
          <span>{move || t("knowledge.qrp-crest-derate")}</span>
        </li>
      </ul>
      <p class="md-qrp-crest-note">{move || t("knowledge.qrp-crest-note")}</p>
    </div>
  }
}
