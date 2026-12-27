//! 读法卡：把「原理」原句拆成三步（辐射 → 反射 → 覆盖），只帮助读图，不是新的计算。

use leptos::prelude::*;

use super::labels::flow_step_text;
use crate::i18n::t;

#[component]
pub(super) fn NvisFlowCard() -> impl IntoView {
  let steps = (0..3)
    .map(|index| {
      let no = format!("{:02}", index + 1);
      view! {
        <li>
          <span class="md-mono">{no}</span>
          <b>{move || flow_step_text(index)}</b>
        </li>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-nvis-flow"
      role="group"
      aria-label=move || t("knowledge.nvis-flow-aria")
    >
      <span class="md-nvis-flow-kicker md-mono">
        {move || t("knowledge.nvis-flow-kicker")}
      </span>
      <ol>{steps}</ol>
      <p class="md-nvis-figure-note">{move || t("knowledge.nvis-flow-note")}</p>
    </div>
  }
}
