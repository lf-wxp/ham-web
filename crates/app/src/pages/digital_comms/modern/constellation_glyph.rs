//! 星座示意：BPSK / QPSK / 8PSK / 16QAM 的 72×48 小图。
//!
//! 点坐标与半径来自 `ham_web_core::digital_comms::glyph`（设计板原值），
//! 只表示点的数量与排布，不是实测图；页头监看与调制方式行共用同一组件，
//! 装饰图形对读屏隐藏（`aria-hidden`）。

use ham_web_core::digital_comms::glyph::Constellation;
use leptos::prelude::*;

#[component]
pub(super) fn ConstellationGlyph(kind: Constellation) -> impl IntoView {
  let (dots, radius) = kind.spec();
  let circles = dots
    .iter()
    .map(|&(x, y)| {
      view! { <circle class="md-dcm-dot" cx=x cy=y r=radius></circle> }
    })
    .collect_view();

  view! {
    <svg class="md-dcm-const" viewBox="0 0 72 48" fill="none" aria-hidden="true">
      <path class="md-dcm-axis" d="M8 40h56M36 6v34"></path>
      {circles}
    </svg>
  }
}
