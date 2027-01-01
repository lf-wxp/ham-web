//! 页头标题列下方：导语 + 三步读法（读任务书 / 守呼叫规程 / 自测与相关）+ 范围说明。
//!
//! 读法三枚标签只标阅读顺序；第三步承接外壳追加的自测与相关主题，不画进页面。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn DxpHeadMain() -> impl IntoView {
  view! {
    <div class="md-dxp-head-main">
      <p class="md-dxp-intro">{move || t("knowledge.dxp-intro")}</p>
      <div
        class="md-dxp-readpath"
        role="list"
        aria-label=move || t("knowledge.fl-readpath-aria")
      >
        <span class="md-dxp-readpath-label md-mono" aria-hidden="true">
          {move || t("knowledge.aw-readpath-label")}
        </span>
        <span class="md-dxp-readpath-item" role="listitem" data-tone="accent">
          <b class="md-mono">"01"</b>
          {move || t("knowledge.dxp-readpath-1")}
        </span>
        <span class="md-dxp-readpath-item" role="listitem" data-tone="blue">
          <b class="md-mono">"02"</b>
          {move || t("knowledge.dxp-readpath-2")}
        </span>
        <span class="md-dxp-readpath-item" role="listitem" data-tone="gold">
          <b class="md-mono">"03"</b>
          {move || t("knowledge.af-readout-after")}
        </span>
      </div>
      <p class="md-dxp-bound">
        <span class="md-dxp-bound-label md-mono" aria-hidden="true">
          {move || t("knowledge.anz-scope-label")}
        </span>
        <span class="md-dxp-bound-text">{move || t("knowledge.dxp-bound")}</span>
      </p>
    </div>
  }
}
