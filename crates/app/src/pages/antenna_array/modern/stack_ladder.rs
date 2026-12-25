//! T4 倍增梯：1 / 2 / 4 / 8 单元四列；0 / +3 / +6 / +9 dB 相对 1 单元的近似换算。
//!
//! 增益数字由 core 的 `stack_gain_db` 按原文「每倍约 +3 dB」换算，不是实测。

use ham_web_core::antenna_array::ARRAY_STACK_STEPS;
use leptos::prelude::*;

use super::stack_gain_text;
use crate::i18n::t;

/// 四根柱的高度（百分比），与设计板的阶梯比例一致。
const BAR_HEIGHTS: [f64; 4] = [16.0, 36.0, 58.0, 80.0];

#[component]
pub(super) fn StackLadder() -> impl IntoView {
  let cols = ARRAY_STACK_STEPS
    .iter()
    .enumerate()
    .map(|(index, &units)| {
      let gain = stack_gain_text(units);
      let height = BAR_HEIGHTS.get(index).copied().unwrap_or_default();
      let style = format!("height:{height:.0}%");
      view! {
        <div class="md-aa-ladder-col">
          <span class="md-aa-ladder-gain md-mono">{gain}</span>
          <span class="md-aa-ladder-bar" style=style></span>
          <span class="md-aa-ladder-n md-mono">{format!("×{units}")}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-aa-ladder">{cols}</div>
    <div class="md-aa-ladder-foot">{move || t("knowledge.aa-ladder-foot")}</div>
  }
}
