//! 卡面上方的等宽刻度：左右 `TRIM` / `FRONT` 英文微标签，中间 21 根短线（每 5 根加高）。
//!
//! 只表示印前校样母题，不标任何尺寸；整条 `aria-hidden`。

use leptos::prelude::*;

/// 刻度短线根数（每 5 根一根加高线）。
const TICK_COUNT: usize = 21;

#[component]
pub(super) fn QslcRuler() -> impl IntoView {
  let ticks = (0..TICK_COUNT)
    .map(|index| view! { <i data-major=(index % 5 == 0).then_some("1")></i> })
    .collect_view();
  view! {
    <div class="md-qslc-ruler" aria-hidden="true">
      <span class="md-qslc-ruler-label md-mono">"TRIM"</span>
      <span class="md-qslc-ruler-ticks">{ticks}</span>
      <span class="md-qslc-ruler-label md-mono">"FRONT"</span>
    </div>
  }
}
