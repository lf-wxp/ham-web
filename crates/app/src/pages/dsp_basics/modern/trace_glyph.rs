//! 采样监看的三条迹线图形：连续正弦 / 虚线底稿 + 等间隔竖线 / 量化阶梯。
//!
//! 只表达形态；点串来自 `ham_web_core::dsp_basics::glyph`，图形 `aria-hidden`。
//! 量化阶梯的 4 个电平只表示「幅度被离散成有限档」，与原文的 8 / 12 / 16 位无关。

use ham_web_core::dsp_basics::glyph::{MONITOR_QUANTIZED_STEP, MONITOR_STEMS, MONITOR_WAVE};
use leptos::prelude::*;

use super::MonitorTrace;

#[component]
pub(super) fn TraceGlyph(trace: MonitorTrace) -> impl IntoView {
  match trace {
    MonitorTrace::Continuous => view! {
      <svg class="md-dsp-trace" viewBox="0 0 132 36" fill="none" aria-hidden="true">
        <polyline class="md-dsp-trace-line" points=MONITOR_WAVE.as_str()></polyline>
      </svg>
    }
    .into_any(),
    MonitorTrace::Sampled => {
      let stems = MONITOR_STEMS
        .iter()
        .map(|stem| {
          view! {
            <>
              <line
                class="md-dsp-trace-stem"
                x1=stem.x.to_string()
                y1="18"
                x2=stem.x.to_string()
                y2=stem.y.clone()
              ></line>
              <circle
                class="md-dsp-trace-dot"
                cx=stem.x.to_string()
                cy=stem.y.clone()
                r="1.6"
              ></circle>
            </>
          }
        })
        .collect_view();
      view! {
        <svg class="md-dsp-trace" viewBox="0 0 132 36" fill="none" aria-hidden="true">
          <polyline class="md-dsp-trace-ghost" points=MONITOR_WAVE.as_str()></polyline>
          {stems}
        </svg>
      }
      .into_any()
    }
    MonitorTrace::Quantized => view! {
      <svg class="md-dsp-trace" viewBox="0 0 132 36" fill="none" aria-hidden="true">
        <path class="md-dsp-trace-step" d=MONITOR_QUANTIZED_STEP.as_str()></path>
      </svg>
    }
    .into_any(),
  }
}
