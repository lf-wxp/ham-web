//! 01 选型结论条：一句话 + 两条依据（全部来自概念与要点原文）。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn BnPick() -> impl IntoView {
  view! {
    <div
      class="md-bn-pick"
      role="list"
      aria-label=move || t("knowledge.bn-pick-aria")
    >
      <span class="md-bn-pick-label md-mono" aria-hidden="true">"PICK"</span>
      <div class="md-bn-pick-main" role="listitem">
        <b>{move || t("knowledge.bn-pick-title")}</b>
        <span>{move || t("knowledge.bn-pick-text")}</span>
      </div>
      <div class="md-bn-pick-why" role="listitem">
        <span data-tone="green">{move || t("knowledge.bn-pick-why-green")}</span>
        <span data-tone="gold">{move || t("knowledge.bn-pick-why-gold")}</span>
      </div>
    </div>
  }
}
