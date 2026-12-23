//! FM 四效应方向示意图：只表达原文所述的方向与关系，不是实测曲线。
//!
//! 0 捕获：绿色强波 + 灰色虚线弱波；1 门限：蓝色 S 曲线 + 约 10 dB 虚线；
//! 2 信噪比改善：三条递增柱；3 预加重 / 去加重：一升一降两条曲线。
//! 坐标轴与曲线都 `aria-hidden`，读数在卡片文字与图注里。
//! 按 SVG 自身宽高比重绘（几何在 `ham_web_core::page_head_svg::fm_glyph_geometry`）：
//! 波形与曲线随宽度展开，三根柱保持 18 宽并在两端之间均布，不再横向拉伸。

use ham_web_core::page_head_svg::{FmGlyphKind, fm_glyph_geometry};
use leptos::prelude::*;
use leptos::svg;

use super::FmKind;
use crate::kit_modern::use_svg_size;

fn core_kind(kind: FmKind) -> FmGlyphKind {
  match kind {
    FmKind::Capture => FmGlyphKind::Capture,
    FmKind::Threshold => FmGlyphKind::Threshold,
    FmKind::Improve => FmGlyphKind::Improve,
    FmKind::Emphasis => FmGlyphKind::Emphasis,
  }
}

#[component]
pub(super) fn FmGlyph(kind: FmKind) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let geo = Memo::new(move |_| fm_glyph_geometry(core_kind(kind), width.get(), height.get()));
  match kind {
    FmKind::Capture => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path class="md-mdt-fm-strong" d=move || geo.with(|g| g.strong.clone())></path>
        <path class="md-mdt-fm-weak" d=move || geo.with(|g| g.weak.clone())></path>
      </svg>
    }
    .into_any(),
    FmKind::Threshold => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path class="md-mdt-fm-axis" d=move || geo.with(|g| g.axis.clone())></path>
        <path class="md-mdt-fm-curve" d=move || geo.with(|g| g.curve.clone())></path>
        <path class="md-mdt-fm-dash" d=move || geo.with(|g| g.dash.clone())></path>
      </svg>
    }
    .into_any(),
    FmKind::Improve => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path class="md-mdt-fm-axis" d=move || geo.with(|g| g.axis.clone())></path>
        {move || {
          geo.with(|g| {
            g.bars
              .iter()
              .map(|bar| {
                view! {
                  <rect
                    class="md-mdt-fm-bar"
                    x=bar.x.clone()
                    y=bar.y
                    width="18"
                    height=bar.h
                  ></rect>
                }
              })
              .collect_view()
          })
        }}
      </svg>
    }
    .into_any(),
    FmKind::Emphasis => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path class="md-mdt-fm-axis" d=move || geo.with(|g| g.axis.clone())></path>
        <path class="md-mdt-fm-pre" d=move || geo.with(|g| g.pre.clone())></path>
        <path class="md-mdt-fm-de" d=move || geo.with(|g| g.de.clone())></path>
      </svg>
    }
    .into_any(),
  }
}
