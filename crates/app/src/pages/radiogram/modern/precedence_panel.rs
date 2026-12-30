//! 04 优先级：引言 + 4 档阶梯（E / P / W / R）+ 第 3 条要点。
//!
//! 引言是 `RADIOGRAM_CONCEPTS[3]`（优先级 Precedence）原文；脚注是
//! `RADIOGRAM_TIPS[2]`（不要滥用紧急）。

use ham_web_core::radiogram_knowledge::{PRECEDENCE_TABLE, RADIOGRAM_CONCEPTS, RADIOGRAM_TIPS};
use leptos::prelude::*;

use super::PRECEDENCE_ID;
use super::labels::precedence_meta_text;
use super::precedence_row::RgPrecedenceRow;
use crate::data::kt_tracked;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RgPrecedencePanel() -> impl IntoView {
  let rows = (0..PRECEDENCE_TABLE.len())
    .map(|index| view! { <RgPrecedenceRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id=PRECEDENCE_ID
      tabindex="-1"
      aria_labelledby="rg-precedence-title"
      title_id="rg-precedence-title"
      class="md-rg-precedence"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.rg-precedence-title")
      meta=TextValue::from(Signal::derive(precedence_meta_text))
    >
      <p class="md-rg-intro">
        {move || kt_tracked(RADIOGRAM_CONCEPTS[3].1)}
      </p>
      <div class="md-rg-prio-rows">{rows}</div>
      <ModernPanelFoot>{move || kt_tracked(RADIOGRAM_TIPS[2])}</ModernPanelFoot>
    </ModernPanel>
  }
}
