//! 采样监看的三条迹线图形：连续正弦 / 虚线底稿 + 等间隔竖线 / 量化阶梯。
//!
//! 只表达形态；点串来自 `ham_web_core::dsp_basics::glyph`，图形 `aria-hidden`。
//! 量化阶梯的 4 个电平只表示「幅度被离散成有限档」，与原文的 8 / 12 / 16 位无关。
//!
//! 窄屏页头右栏铺满整宽时按 SVG 自身显示宽度横向重绘：高度锁在 22px 紧凑上限，
//! `viewBox` 宽度随容器宽度展开（几何在 `ham_web_core::page_head_svg::dsp_monitor_geometry`）。

use ham_web_core::page_head_svg::dsp_monitor_geometry;
use leptos::prelude::*;
use leptos::svg;

use super::MonitorTrace;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn TraceGlyph(trace: MonitorTrace) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| dsp_monitor_geometry(width.get()));
  match trace {
    MonitorTrace::Continuous => view! {
      <svg
        class="md-dsp-trace"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <polyline class="md-dsp-trace-line" points=move || geo.with(|g| g.wave.clone())></polyline>
      </svg>
    }
    .into_any(),
    MonitorTrace::Sampled => view! {
      <svg
        class="md-dsp-trace"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <polyline class="md-dsp-trace-ghost" points=move || geo.with(|g| g.wave.clone())></polyline>
        {move || {
          geo.with(|g| {
            g.stems
              .iter()
              .map(|(x, y)| {
                view! {
                  <>
                    <line
                      class="md-dsp-trace-stem"
                      x1=x.clone()
                      y1="18"
                      x2=x.clone()
                      y2=y.clone()
                    ></line>
                    <circle class="md-dsp-trace-dot" cx=x.clone() cy=y.clone() r="1.6"></circle>
                  </>
                }
              })
              .collect_view()
          })
        }}
      </svg>
    }
    .into_any(),
    MonitorTrace::Quantized => view! {
      <svg
        class="md-dsp-trace"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path class="md-dsp-trace-step" d=move || geo.with(|g| g.step.clone())></path>
      </svg>
    }
    .into_any(),
  }
}
