//! 01 逐时曲线：MUF（蓝线，1.8px）/ LUF（黄线，1.5px）/ 当前查看时刻（橙色虚线）。
//!
//! 轴刻度用 HTML 保持可读；查看时刻只改变虚线，不重绘预测曲线。

use ham_web_core::page_head_svg::muf_curve_geometry;
use leptos::prelude::*;
use leptos::svg;

use super::HeatState;
use crate::i18n::t;
use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn CurveBlock(state: HeatState) -> impl IntoView {
  let svg = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(svg);
  let geo = Memo::new(move |_| {
    state.map.with(|map| {
      map
        .as_ref()
        .map(|m| muf_curve_geometry(m, width.get(), height.get()))
        .unwrap_or_default()
    })
  });

  view! {
    <div class="md-muf-curve">
      <div class="md-muf-curve-head">
        <span>{move || t("tools.hourly-muf-luf-blue")}</span>
        <span class="md-mono">"MHz"</span>
      </div>
      <svg
        class="md-muf-curve-svg"
        node_ref=svg
        viewBox=move || geo.with(|g| g.view_box.clone())
        role="img"
        aria-label=move || t("tools.hourly-muf-and-luf")
      >
        <path
          class="md-muf-curve-luf"
          d=move || geo.with(|g| g.luf.clone())
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
        ></path>
        <path
          class="md-muf-curve-muf"
          d=move || geo.with(|g| g.muf.clone())
          stroke-width="1.8"
          vector-effect="non-scaling-stroke"
        ></path>
        <path
          class="md-muf-curve-mark"
          d=move || geo.with(|g| g.marker(state.hour_idx()))
          stroke-dasharray="3 4"
          stroke-width="1"
        ></path>
      </svg>
      <div class="md-muf-curve-axis md-mono" aria-hidden="true">
        <span>"00:00"</span>
        <span>"06:00"</span>
        <span>"12:00"</span>
        <span>"18:00"</span>
        <span>"24:00"</span>
      </div>
    </div>
  }
}
