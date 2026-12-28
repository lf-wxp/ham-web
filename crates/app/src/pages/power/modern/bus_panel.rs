//! 02 母线台：三节点单线图（电源 → 线材与接头 → 电台，两段 `DC` 母线）+ 2 条口径。
//!
//! 只表达要点第 1–2 条的供电关系：不画熔断、极性与线径数值，也不提供电流、压降或
//! 线径计算；这些关键词只在 04 的原文句里出现。

use ham_web_core::power::POWER_BUS_RULES;
use leptos::prelude::*;

use super::bus_node::PwBusNode;
use super::bus_rule::PwBusRule;
use super::labels::bus_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwBusPanel() -> impl IntoView {
  let rules = POWER_BUS_RULES
    .iter()
    .enumerate()
    .map(|(index, _)| view! { <PwBusRule index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pw-bus-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pw-bus-title"
      aria_labelledby="md-pw-bus-title"
      id="md-pw-bus"
      title=TextValue::i18n("knowledge.pw-bus-title")
      meta=TextValue::from(Signal::derive(bus_meta_text))
    >
      <div class="md-pw-schematic">
        <PwBusNode index=0 />
        <div class="md-pw-wire" aria-hidden="true">
          <span class="md-pw-wire-line"></span>
          <i class="md-mono">"DC"</i>
        </div>
        <PwBusNode index=1 />
        <div class="md-pw-wire" aria-hidden="true">
          <span class="md-pw-wire-line"></span>
          <i class="md-mono">"DC"</i>
        </div>
        <PwBusNode index=2 />
      </div>
      <ol class="md-pw-rules">{rules}</ol>
    </ModernPanel>
  }
}
