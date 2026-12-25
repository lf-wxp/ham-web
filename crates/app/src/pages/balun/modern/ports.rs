//! 端口条：两端类型的图形化（平衡 / 不平衡），绿 / 金只区分两端。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn BnPorts(first: &'static str, second: &'static str) -> impl IntoView {
  view! {
    <div
      class="md-bn-ports"
      role="list"
      aria-label=move || t("knowledge.bn-ports-aria")
    >
      <span role="listitem" data-tone="green">{move || t(first)}</span>
      <i aria-hidden="true">"⇄"</i>
      <span role="listitem" data-tone="gold">{move || t(second)}</span>
    </div>
  }
}
