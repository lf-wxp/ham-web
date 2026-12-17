//! 用法条：一块面板合并规则、呼号示例与读音脚注（取代旧的统计卡 + 说明卡）。
//! 示例为静态文本，不可编辑、不朗读整串；数字仍直接读数字，本页只收 A–Z。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn PhoneticUsage() -> impl IntoView {
  view! {
    <div class="md-panel md-panel-flush md-phon-usage">
      <div class="md-phon-usage-body">
        <div class="md-phon-usage-main">
          <span class="md-phon-usage-label md-mono">
            {move || t("morse.phonetic-usage-label")}
          </span>
          <p>{move || t("morse.phonetic-usage-rule")}</p>
        </div>
        <div class="md-phon-usage-example">
          <span class="md-phon-usage-kicker md-mono">
            {move || t("morse.phonetic-example-label")}
          </span>
          <div class="md-phon-usage-line">
            <span class="md-phon-callsign md-mono">"BG4XXX"</span>
            <span class="md-phon-arrow" aria-hidden="true">"→"</span>
            <span class="md-phon-spelled">{move || t("morse.phonetic-example-spelled")}</span>
          </div>
        </div>
      </div>
      <div class="md-phon-usage-foot">
        <span class="md-phon-usage-note">{move || t("morse.phonetic-usage-foot")}</span>
      </div>
    </div>
  }
}
