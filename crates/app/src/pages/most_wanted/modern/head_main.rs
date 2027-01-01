//! 页头标题列下方：导语 + 三步读法（看实时榜 / 对猎取清单 / 读概念与策略）+ 领域标签 +
//! `SCOPE` 范围说明。
//!
//! 读法三枚标签只标阅读顺序；两份名单分开读的边界在导语与 `SCOPE` 两处写明。

use leptos::prelude::*;

use super::labels::scope_text;
use crate::i18n::t;

#[component]
pub(super) fn RareHeadMain() -> impl IntoView {
  view! {
    <div class="md-rare-head-main">
      <p class="md-rare-intro">{move || t("knowledge.rare-intro")}</p>
      <div
        class="md-rare-readpath"
        role="list"
        aria-label=move || t("knowledge.fl-readpath-aria")
      >
        <span class="md-rare-readpath-label md-mono" aria-hidden="true">
          {move || t("knowledge.aw-readpath-label")}
        </span>
        <span class="md-rare-readpath-item" role="listitem" data-tone="blue">
          <b class="md-mono">"01"</b>
          {move || t("knowledge.rare-readpath-1")}
        </span>
        <span class="md-rare-readpath-item" role="listitem" data-tone="gold">
          <b class="md-mono">"02"</b>
          {move || t("knowledge.rare-readpath-2")}
        </span>
        <span class="md-rare-readpath-item" role="listitem" data-tone="violet">
          <b class="md-mono">"03"</b>
          {move || t("knowledge.rare-readpath-3")}
        </span>
      </div>
      <div class="md-rare-tags">
        <span class="md-rare-tag" data-tone="blue">
          {move || t("knowledge.rare-tag-live")}
        </span>
        <span class="md-rare-tag" data-tone="gold">
          {move || t("knowledge.rare-tag-watch")}
        </span>
      </div>
      <p class="md-rare-bound">
        <span class="md-rare-bound-label md-mono" aria-hidden="true">
          {move || t("knowledge.anz-scope-label")}
        </span>
        <span class="md-rare-bound-text">{move || scope_text()}</span>
      </p>
    </div>
  }
}
