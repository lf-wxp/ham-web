//! 匝数尺：0–12 匝横轴，磁环 4–8 匝（绿）与空心 ugly balun 8–12 匝（金）两段。
//!
//! 刻度与区间都从 `BALUN_TURNS_RANGES` 派生；不是仪表读数，只是原文两个匝数区间的图形化。

use ham_web_core::balun::{BALUN_TURNS_RANGES, BALUN_TURNS_TICKS, balun_turns_span};
use leptos::prelude::*;

use super::labels::{turns_aria_text, turns_value_text};
use crate::i18n::t;

#[component]
pub(super) fn BnTurns() -> impl IntoView {
  let [toroid, air] = BALUN_TURNS_RANGES;
  let span_style = |range| {
    let (left, width) = balun_turns_span(range);
    format!("left:{left:.2}%;width:{width:.2}%")
  };
  let ticks = BALUN_TURNS_TICKS.map(|tick| view! { <span>{tick}</span> });

  view! {
    <div
      class="md-bn-turns"
      role="img"
      aria-label=turns_aria_text
    >
      <div class="md-bn-turns-head">
        <span>{move || t("knowledge.bn-turns-toroid")}</span>
        <b class="md-mono">{move || turns_value_text(toroid)}</b>
      </div>
      <div class="md-bn-turns-track" aria-hidden="true">
        <i data-kind=toroid.kind style=span_style(toroid)></i>
        <i data-kind=air.kind style=span_style(air)></i>
      </div>
      <div class="md-bn-turns-scale md-mono" aria-hidden="true">
        {ticks}
      </div>
      <div class="md-bn-turns-row">
        <span>{move || t("knowledge.bn-turns-air")}</span>
        <b class="md-mono">{move || turns_value_text(air)}</b>
      </div>
    </div>
  }
}
