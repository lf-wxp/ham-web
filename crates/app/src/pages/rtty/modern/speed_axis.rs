//! 模式带顶部的 0–70 波特线性速度尺：三条键盘模式共用同一把尺。

use ham_web_core::rtty::{RTTY_SPEED_TICKS, rt_baud_label, rt_speed_pct};
use leptos::prelude::*;

use crate::i18n::{decimal_comma, t};
use crate::kit_modern::{flag_attr, left_style};

#[component]
pub(super) fn SpeedAxis() -> impl IntoView {
  let ticks = RTTY_SPEED_TICKS
    .iter()
    .map(|&(baud, major)| {
      view! {
        <i
          class="md-rt-axis-tick"
          data-major=flag_attr(major)
          style=left_style(rt_speed_pct(baud))
          aria-hidden="true"
        >
          <span>{move || rt_baud_label(baud, decimal_comma())}</span>
        </i>
      }
    })
    .collect_view();

  view! {
    <div class="md-rt-axis">
      <div class="md-rt-axis-top">
        <span class="md-rt-axis-title">{move || t("knowledge.rt-axis-title")}</span>
        <span class="md-rt-axis-note md-mono">{move || t("knowledge.rt-axis-note")}</span>
      </div>
      <div class="md-rt-axis-track" aria-hidden="true">
        {ticks}
      </div>
    </div>
  }
}
