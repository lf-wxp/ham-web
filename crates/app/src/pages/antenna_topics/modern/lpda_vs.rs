//! 03 与八木对照的 2 格：LPDA 整个频带内平稳但单位长度增益低；八木窄带内更好。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn AtpLpdaVs() -> impl IntoView {
  view! {
    <div class="md-atp-vs">
      <div class="md-atp-vs-cell" data-tone="green">
        <span class="md-mono">"LPDA"</span>
        <b>{move || t("knowledge.atp-vs-lpda-b")}</b>
        <i>{move || t("knowledge.atp-vs-lpda-i")}</i>
      </div>
      <div class="md-atp-vs-cell" data-tone="gold">
        <span class="md-mono">"YAGI"</span>
        <b>{move || t("knowledge.atp-vs-yagi-b")}</b>
        <i>{move || t("knowledge.atp-vs-yagi-i")}</i>
      </div>
    </div>
  }
}
