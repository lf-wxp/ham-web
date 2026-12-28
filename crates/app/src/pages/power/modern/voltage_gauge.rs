//! 单格 / 单节电压尺：固定 0–4V 标尺，填充与标记点只由 core 换算的百分比定位。
//!
//! 只读示意（`role="img"` + 本地化语义名；刻度内部 `aria-hidden`），不是滑块也不是
//! 仪表读数；两枚 1.2V 电池标记重叠是预期结果。

use leptos::prelude::*;

use super::labels::{gauge_aria_text, gauge_pct};
use crate::i18n::t;

#[component]
pub(super) fn PwVoltageGauge(index: usize) -> impl IntoView {
  let pct = gauge_pct(index);
  let fill_style = format!("--pw-v:{pct}");
  let dot_style = format!("--pw-v:{pct}");

  view! {
    <div class="md-pw-gauge" role="img" aria-label=move || gauge_aria_text(index)>
      <div class="md-pw-gauge-track" aria-hidden="true">
        <span class="md-pw-gauge-fill" style=fill_style></span>
        <i class="md-pw-gauge-dot" style=dot_style></i>
      </div>
      <div class="md-pw-gauge-ticks md-mono" aria-hidden="true">
        <span>"0"</span>
        <span>"1"</span>
        <span>"2"</span>
        <span>"3"</span>
        <span>{move || t("knowledge.pw-gauge-max")}</span>
      </div>
    </div>
  }
}
