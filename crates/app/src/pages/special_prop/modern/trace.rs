//! 特殊传播方式的路径剖面：420×120 共享层线图，三条虚线自上而下是地外 / 电离层 / 对流层，
//! 实线为地面。
//!
//! 六张卡共用同一套 y 坐标，峰值对齐层线，第一次能在同一视线上比较「借哪一层」；
//! 只表达路径形态，不表示高度读数、频率、距离、仰角或链路预算。图形全部用
//! `currentColor`（颜色由卡片的 `--sp-ink` 提供），装饰图形 `aria-hidden`。
//! 按 SVG 自身宽高比重绘（几何在 `ham_web_core::page_head_svg::sp_trace_geometry`）：
//! 层线与路径两端随卡片宽度展开，月牙 / 卫星 / 极光帘等图元保持原尺寸与比例；
//! CSS 负责描边样式与 `vector-effect: non-scaling-stroke`。

use ham_web_core::page_head_svg::sp_trace_geometry;
use ham_web_core::special_prop::SpTraceKind;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn SpTrace(kind: SpTraceKind) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let geo = Memo::new(move |_| sp_trace_geometry(kind, width.get(), height.get()));

  let guides = view! {
    <>
      <path class="md-sp-guide" d=move || geo.with(|g| g.guide_24.clone())></path>
      <path class="md-sp-guide" d=move || geo.with(|g| g.guide_52.clone())></path>
      <path class="md-sp-guide" d=move || geo.with(|g| g.guide_80.clone())></path>
      <path class="md-sp-ground" d=move || geo.with(|g| g.ground.clone())></path>
      <path class="md-sp-station" d=move || geo.with(|g| g.station.clone())></path>
    </>
  };
  let shapes = match kind {
    SpTraceKind::Eme => view! {
      <>
        <path class="md-sp-line" d=move || geo.with(|g| g.line.clone())></path>
        <path class="md-sp-body" d=move || geo.with(|g| g.body.clone())></path>
        {move || {
          geo.with(|g| {
            g.dots
              .iter()
              .map(|dot| {
                view! { <circle class="md-sp-dot" cx=dot.cx.clone() cy=dot.cy r=dot.r></circle> }
              })
              .collect_view()
          })
        }}
      </>
    }
    .into_any(),
    SpTraceKind::Satellite => view! {
      <>
        <path class="md-sp-line md-sp-line--dash" d=move || geo.with(|g| g.line.clone())></path>
        <path class="md-sp-line md-sp-line--dash" d=move || geo.with(|g| g.line_b.clone())></path>
        <rect
          class="md-sp-body"
          x=move || geo.with(|g| g.body_rect_x.clone())
          y="28"
          width="16"
          height="16"
          rx="2"
        ></rect>
        <path class="md-sp-body" d=move || geo.with(|g| g.antenna.clone())></path>
        {move || {
          geo.with(|g| {
            g.dots
              .iter()
              .map(|dot| {
                view! { <circle class="md-sp-dot" cx=dot.cx.clone() cy=dot.cy r=dot.r></circle> }
              })
              .collect_view()
          })
        }}
      </>
    }
    .into_any(),
    SpTraceKind::MeteorScatter => view! {
      <>
        <path class="md-sp-line md-sp-line--dash" d=move || geo.with(|g| g.line.clone())></path>
        <path class="md-sp-line md-sp-line--dash" d=move || geo.with(|g| g.line_b.clone())></path>
        <path class="md-sp-streak" d=move || geo.with(|g| g.streak.clone())></path>
        {move || {
          geo.with(|g| {
            g.dots
              .iter()
              .map(|dot| {
                view! { <circle class="md-sp-dot" cx=dot.cx.clone() cy=dot.cy r=dot.r></circle> }
              })
              .collect_view()
          })
        }}
      </>
    }
    .into_any(),
    SpTraceKind::Aurora => view! {
      <>
        <path class="md-sp-line" d=move || geo.with(|g| g.line.clone())></path>
        <path class="md-sp-aurora" d=move || geo.with(|g| g.aurora.clone())></path>
        {move || {
          geo.with(|g| {
            g.dots
              .iter()
              .map(|dot| {
                view! { <circle class="md-sp-dot" cx=dot.cx.clone() cy=dot.cy r=dot.r></circle> }
              })
              .collect_view()
          })
        }}
      </>
    }
    .into_any(),
    SpTraceKind::TropoScatter => view! {
      <>
        <path class="md-sp-line md-sp-line--dash" d=move || geo.with(|g| g.line.clone())></path>
        {move || {
          geo.with(|g| {
            g.dots
              .iter()
              .map(|dot| {
                view! { <circle class="md-sp-dot" cx=dot.cx.clone() cy=dot.cy r=dot.r></circle> }
              })
              .collect_view()
          })
        }}
      </>
    }
    .into_any(),
    SpTraceKind::Duct => view! {
      <>
        <path class="md-sp-line" d=move || geo.with(|g| g.line.clone())></path>
        <path class="md-sp-bound" d=move || geo.with(|g| g.bound.clone())></path>
        {move || {
          geo.with(|g| {
            g.dots
              .iter()
              .map(|dot| {
                view! { <circle class="md-sp-dot" cx=dot.cx.clone() cy=dot.cy r=dot.r></circle> }
              })
              .collect_view()
          })
        }}
      </>
    }
    .into_any(),
  };

  view! {
    <svg
      class="md-sp-trace-svg"
      viewBox=move || geo.with(|g| g.view_box.clone())
      aria-hidden="true"
      node_ref=glyph
    >
      {guides}
      {shapes}
    </svg>
  }
}
