//! 页头右栏的数据管线卡：四行依次写清 `RepeaterBook → 按国家查询 → 筛选 →
//! CHIRP CSV · 地平线`，底部说明「进页不请求，点查询才发」。
//!
//! 缓存天数与单次上限取自 `ham_web_core::repeater`（与服务端共用同一常量）。

use leptos::prelude::*;

use super::labels::path_cache_text;
use crate::i18n::t;

#[component]
pub(super) fn RptDataPath() -> impl IntoView {
  view! {
    <div
      class="md-rpt-path"
      role="group"
      aria-label=Signal::derive(move || t("knowledge.rpt-path-title"))
    >
      <div class="md-rpt-path-head">
        <span>{move || t("knowledge.rpt-path-title")}</span>
        <span class="md-mono">{move || t("knowledge.rpt-path-remote")}</span>
      </div>
      <div class="md-rpt-path-row">
        <b class="md-mono">"01"</b>
        <span>"RepeaterBook"</span>
        <em>{move || t("knowledge.rpt-path-01-note")}</em>
      </div>
      <div class="md-rpt-path-row" data-tone="blue">
        <b class="md-mono">"02"</b>
        <span>{move || t("knowledge.rpt-path-02-name")}</span>
        <em>{move || path_cache_text()}</em>
      </div>
      <div class="md-rpt-path-row">
        <b class="md-mono">"03"</b>
        <span>{move || t("knowledge.rpt-path-03-name")}</span>
        <em>{move || t("knowledge.cb-flow-who-local")}</em>
      </div>
      <div class="md-rpt-path-row" data-tone="accent">
        <b class="md-mono">"04"</b>
        <span>{move || t("knowledge.rpt-path-04-name")}</span>
        <em>{move || t("knowledge.rpt-local-file")}</em>
      </div>
      <p class="md-rpt-path-foot">{move || t("knowledge.rpt-path-foot")}</p>
    </div>
  }
}
