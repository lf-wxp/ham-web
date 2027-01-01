//! 页头右栏值班台卡（crest）：斜纹警示条 + `WATCH DESK / 值班台` + 大字态度
//! 「先听后发」+ 3 / 3 / 5 三行读数 + 脚注。
//!
//! 三行读数由 core 计数派生（组织 3 / 波段 3 + 频率 4 / 纪律 5），不是业务状态；
//! 斜纹条 `aria-hidden`；`<720` 整卡隐藏（总则仍完整留在 04 的印章与标题里）。

use ham_web_core::emcomm::{emcomm_band_count, emcomm_org_count, emcomm_rule_count};
use leptos::prelude::*;

use super::labels::crest_band_freqs_text;
use crate::i18n::t;

#[component]
pub(super) fn EmcommCrest() -> impl IntoView {
  let orgs = emcomm_org_count();
  let bands = emcomm_band_count();
  let rules = emcomm_rule_count();

  view! {
    <div
      class="md-ew-crest"
      role="group"
      aria-label=Signal::derive(move || t("knowledge.emcomm-crest-aria"))
    >
      <div class="md-ew-crest-hazard" aria-hidden="true"></div>
      <div class="md-ew-crest-head">
        <span>{move || t("knowledge.emcomm-crest-head")}</span>
        <span class="md-mono">"REFERENCE"</span>
      </div>
      <div class="md-ew-crest-main">
        <b>{move || t("knowledge.sv-tip-key-listen")}</b>
        <i class="md-mono">"LISTEN FIRST"</i>
      </div>
      <ul class="md-ew-crest-list">
        <li>
          <b class="md-mono">{orgs}</b>
          <span>{move || t("knowledge.emcomm-crest-orgs")}</span>
        </li>
        <li>
          <b class="md-mono">{bands}</b>
          <span>{move || crest_band_freqs_text()}</span>
        </li>
        <li>
          <b class="md-mono">{rules}</b>
          <span>{move || t("knowledge.emcomm-crest-rules")}</span>
        </li>
      </ul>
      <p class="md-ew-crest-note">{move || t("knowledge.emcomm-crest-note")}</p>
    </div>
  }
}
