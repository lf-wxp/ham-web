//! 60 秒时隙盘（装饰示意）：外圈 4 段 = FT8、内圈 8 段 = FT4、
//! 每 5 秒一根刻度（每 15 秒主刻度）、金色指针在 8 秒处。
//!
//! 盘只示意 60 秒内的节拍与两种周期，不是实时读数；读屏跳过（`aria-hidden`），
//! 语义由旁边的三行图例与下方主时基承担。几何数值与设计板 `pg_ft8` 一致。

use std::f64::consts::{FRAC_PI_2, TAU};

use leptos::prelude::*;

use super::{WHEEL_HAND_SECS, WHEEL_TICKS, wheel_legend_ft4, wheel_legend_ft8, wheel_legend_head};
use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn SlotWheel() -> impl IntoView {
  let ticks = (0..WHEEL_TICKS)
    .map(|index| {
      let angle = index as f64 / WHEEL_TICKS as f64 * TAU - FRAC_PI_2;
      let major = index % 3 == 0;
      let r1 = if major { 37.0 } else { 41.0 };
      let r2 = 46.0;
      let x1 = format!("{:.1}", 60.0 + angle.cos() * r1);
      let y1 = format!("{:.1}", 60.0 + angle.sin() * r1);
      let x2 = format!("{:.1}", 60.0 + angle.cos() * r2);
      let y2 = format!("{:.1}", 60.0 + angle.sin() * r2);
      view! {
        <line
          x1=x1
          y1=y1
          x2=x2
          y2=y2
          class="md-ft8-wheel-tick"
          data-major=flag_attr(major)
        ></line>
      }
    })
    .collect_view();

  let hand_angle = WHEEL_HAND_SECS as f64 / 60.0 * TAU - FRAC_PI_2;
  let hx1 = format!("{:.1}", 60.0 + hand_angle.cos() * 24.0);
  let hy1 = format!("{:.1}", 60.0 + hand_angle.sin() * 24.0);
  let hx2 = format!("{:.1}", 60.0 + hand_angle.cos() * 50.0);
  let hy2 = format!("{:.1}", 60.0 + hand_angle.sin() * 50.0);

  view! {
    <div class="md-ft8-wheel-box">
      <svg class="md-ft8-wheel" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" class="md-ft8-wheel-rim"></circle>
        <circle
          cx="60"
          cy="60"
          r="52"
          class="md-ft8-wheel-ft8"
          transform="rotate(-90 60 60)"
        ></circle>
        <circle
          cx="60"
          cy="60"
          r="44"
          class="md-ft8-wheel-ft4"
          transform="rotate(-90 60 60)"
        ></circle>
        {ticks}
        <line x1=hx1 y1=hy1 x2=hx2.clone() y2=hy2.clone() class="md-ft8-wheel-hand"></line>
        <circle cx=hx2 cy=hy2 r="2.4" class="md-ft8-wheel-dot"></circle>
        <text x="60" y="57" text-anchor="middle" class="md-ft8-wheel-num">
          {move || t("knowledge.ft8-wheel-center")}
        </text>
        <text x="60" y="70" text-anchor="middle" class="md-ft8-wheel-cap">
          {move || t("knowledge.ft8-wheel-cap")}
        </text>
      </svg>
      <div class="md-ft8-wheel-legend">
        <span class="md-ft8-wheel-row" data-mode="ft8">
          <i aria-hidden="true"></i>
          {move || wheel_legend_ft8()}
        </span>
        <span class="md-ft8-wheel-row" data-mode="ft4">
          <i aria-hidden="true"></i>
          {move || wheel_legend_ft4()}
        </span>
        <span class="md-ft8-wheel-row" data-mode="head">
          <i aria-hidden="true"></i>
          {move || wheel_legend_head()}
        </span>
      </div>
    </div>
  }
}
