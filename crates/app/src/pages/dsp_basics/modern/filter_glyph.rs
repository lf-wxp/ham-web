//! 滤波器卡的示意响应：线性 / 非线性相位直线与弯曲、匹配滤波相关峰、抗混叠低通。
//!
//! 路径取值沿用设计板 `pg_dsp.js` 的 `S9.dspFilterGlyph`，只表达原文所述方向；
//! 装饰图形 `aria-hidden`。按 SVG 自身宽高比重绘（几何在
//! `ham_web_core::page_head_svg::dsp_filter_geometry`）：响应曲线随宽度展开，
//! 匹配滤波的三角相关峰保持原宽并居中，不再用 `preserveAspectRatio="none"` 拉伸。

use ham_web_core::dsp_basics::FilterGlyph as FilterGlyphKind;
use ham_web_core::page_head_svg::dsp_filter_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn FilterGlyph(kind: FilterGlyphKind) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let geo = Memo::new(move |_| dsp_filter_geometry(kind, width.get(), height.get()));
  let body = match kind {
    FilterGlyphKind::Linear => view! {
      <path class="md-dsp-glyph-axis" d=move || geo.with(|g| g.axis.clone())></path>
      <path class="md-dsp-glyph-line" d=move || geo.with(|g| g.line.clone())></path>
    }
    .into_any(),
    FilterGlyphKind::Nonlinear => view! {
      <path class="md-dsp-glyph-axis" d=move || geo.with(|g| g.axis.clone())></path>
      <path class="md-dsp-glyph-line" d=move || geo.with(|g| g.line.clone())></path>
    }
    .into_any(),
    FilterGlyphKind::Matched => view! {
      <path class="md-dsp-glyph-axis" d=move || geo.with(|g| g.axis.clone())></path>
      <path class="md-dsp-glyph-noise" d=move || geo.with(|g| g.noise.clone())></path>
      <path class="md-dsp-glyph-peak" d=move || geo.with(|g| g.peak.clone())></path>
    }
    .into_any(),
    FilterGlyphKind::Antialias => view! {
      <path class="md-dsp-glyph-axis" d=move || geo.with(|g| g.axis.clone())></path>
      <path class="md-dsp-glyph-mask" d=move || geo.with(|g| g.mask.clone())></path>
    }
    .into_any(),
  };

  view! {
    <svg
      class="md-dsp-filter-glyph"
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      node_ref=glyph
    >
      {body}
    </svg>
  }
}
