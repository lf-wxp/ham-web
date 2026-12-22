//! 交接条：`B 05 报主管部门 → C 01 受理与登记` + 一句说明。
//!
//! 两端取自 `coordination_handoff()`（B 泳道最后一步、C 泳道第一步），不新增步骤；
//! 箭头 `aria-hidden`，读屏按「B 05 报主管部门 / C 01 受理与登记」线性读出。

use ham_web_core::coordination::coordination_handoff;
use leptos::prelude::*;

use super::{handoff_note_text, translated};
use crate::i18n::t;

fn chip_text(lane: &'static str, step: usize, name: &'static str) -> String {
  format!("{lane} {step:02} {}", translated(name)())
}

#[component]
pub(super) fn Handoff() -> impl IntoView {
  let Some(link) = coordination_handoff() else {
    return ().into_any();
  };
  let from = move || chip_text(link.from_lane, link.from_step, link.from_name);
  let to = move || chip_text(link.to_lane, link.to_step, link.to_name);

  view! {
    <div class="md-co-handoff">
      <span class="md-co-handoff-label md-mono">{move || t("knowledge.co-handoff-label")}</span>
      <span class="md-co-handoff-chip" data-tone="gold">{from}</span>
      <span class="md-co-handoff-arrow" aria-hidden="true">"→"</span>
      <span class="md-co-handoff-chip" data-tone="red">{to}</span>
      <p>{move || handoff_note_text()}</p>
    </div>
  }
  .into_any()
}
