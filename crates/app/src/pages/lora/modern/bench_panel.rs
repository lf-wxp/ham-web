//! 调制台面板：SF / BW / CR 三个旋钮同排 + 低速率优化通栏。
//!
//! 三个旋钮把概念原文（是什么）与参数原文（取值 / 取舍）合并到同屏；SF 阶梯的
//! 2^SF 码片数与相对速率、带宽梯度与编码率格子是呈现派生；低速率优化取
//! `LORA_PARAMS` 第 4 条。

use ham_web_core::lora_knowledge::{LoraKnob, low_rate_param};
use leptos::prelude::*;

use super::knob_card::KnobCard;
use super::panel_foot::PanelFoot;
use super::{bench_foot_text, bench_meta_text};
use crate::data::kt_tracked;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BenchPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(bench_meta_text));
  let knobs = LoraKnob::ALL
    .into_iter()
    .map(|knob| view! { <KnobCard knob=knob /> })
    .collect_view();
  let (low_name, low_value, low_why) = low_rate_param();

  view! {
    <ModernPanel
      class="md-lor-bench-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.lor-bench-panel")
      meta=meta
    >
      <div class="md-lor-bench">{knobs}</div>
      <div class="md-lor-lowrate">
        <div class="md-lor-lowrate-head">
          <span class="md-lor-lowrate-badge">{move || kt_tracked(low_name)}</span>
          <span class="md-lor-lowrate-value">{move || kt_tracked(low_value)}</span>
        </div>
        <p class="md-lor-lowrate-why">{move || kt_tracked(low_why)}</p>
      </div>
      <PanelFoot>{move || bench_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
