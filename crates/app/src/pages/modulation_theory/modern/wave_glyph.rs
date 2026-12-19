//! 装饰性 SVG 波形：AM（包络 + 载波）、FM（疏密变化）、PM（相位错开）。
//!
//! 取点公式与设计板 `S9.mdtWave` 一致，只表达「载波参数怎么变」，不是实测波形；
//! 读屏跳过（`aria-hidden`），语义由旁边的方式名与说明承担。

use ham_web_core::modulation_theory::wave;
use leptos::prelude::*;

use super::WaveKind;

#[component]
pub(super) fn WaveGlyph(kind: WaveKind) -> impl IntoView {
  match kind {
    WaveKind::Am => view! {
      <svg class="md-mdt-wave" viewBox="0 0 132 40" fill="none" aria-hidden="true">
        <polyline class="md-mdt-wave-env" points=wave::AM_UPPER.as_str()></polyline>
        <polyline class="md-mdt-wave-env" points=wave::AM_LOWER.as_str()></polyline>
        <polyline class="md-mdt-wave-line" points=wave::AM.as_str()></polyline>
      </svg>
    }
    .into_any(),
    WaveKind::Fm => view! {
      <svg class="md-mdt-wave" viewBox="0 0 132 40" fill="none" aria-hidden="true">
        <polyline class="md-mdt-wave-line" points=wave::FM.as_str()></polyline>
      </svg>
    }
    .into_any(),
    WaveKind::Pm => view! {
      <svg class="md-mdt-wave" viewBox="0 0 132 40" fill="none" aria-hidden="true">
        <polyline class="md-mdt-wave-base" points=wave::PM_BASE.as_str()></polyline>
        <polyline class="md-mdt-wave-line" points=wave::PM.as_str()></polyline>
      </svg>
    }
    .into_any(),
  }
}
