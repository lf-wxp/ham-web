//! 双音 / 变频波形示意：FSK（上下两个不同频率）与 MSK / GFSK（一条连续变频）。
//!
//! 点串取自 `ham_web_core::digital_comms::glyph`，只表达
//! 「用频率变化承载符号」，不是实测波形；对读屏隐藏（`aria-hidden`）。

use ham_web_core::digital_comms::glyph::{FSK_HIGH, FSK_LOW, MSK_LEFT, MSK_RIGHT};
use leptos::prelude::*;

/// 两种双音 / 变频波形。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum WaveKind {
  Fsk,
  Msk,
}

#[component]
pub(super) fn WaveGlyph(kind: WaveKind) -> impl IntoView {
  match kind {
    WaveKind::Fsk => view! {
      <svg class="md-dcm-wave" viewBox="0 0 72 48" fill="none" aria-hidden="true">
        <path class="md-dcm-axis" d="M8 40h56"></path>
        <polyline class="md-dcm-wave-line" points=FSK_HIGH.as_str()></polyline>
        <polyline class="md-dcm-wave-line" points=FSK_LOW.as_str()></polyline>
      </svg>
    }
    .into_any(),
    WaveKind::Msk => view! {
      <svg class="md-dcm-wave" viewBox="0 0 72 48" fill="none" aria-hidden="true">
        <path class="md-dcm-axis" d="M8 40h56"></path>
        <path class="md-dcm-axis" d="M8 24h56"></path>
        <polyline class="md-dcm-wave-line" points=MSK_LEFT.as_str()></polyline>
        <polyline class="md-dcm-wave-line" points=MSK_RIGHT.as_str()></polyline>
      </svg>
    }
    .into_any(),
  }
}
