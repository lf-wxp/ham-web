//! 滤波器卡的示意响应：线性 / 非线性相位直线与弯曲、匹配滤波相关峰、抗混叠低通。
//!
//! 路径取值沿用设计板 `pg_dsp.js` 的 `S9.dspFilterGlyph`，只表达原文所述方向；
//! 装饰图形 `aria-hidden`。

use ham_web_core::dsp_basics::FilterGlyph as FilterGlyphKind;
use leptos::prelude::*;

#[component]
pub(super) fn FilterGlyph(kind: FilterGlyphKind) -> impl IntoView {
  let body = match kind {
    FilterGlyphKind::Linear => view! {
      <path class="md-dsp-glyph-axis" d="M8 38h104M8 38V6"></path>
      <path class="md-dsp-glyph-line" d="M8 34L112 8"></path>
    }
    .into_any(),
    FilterGlyphKind::Nonlinear => view! {
      <path class="md-dsp-glyph-axis" d="M8 38h104M8 38V6"></path>
      <path class="md-dsp-glyph-line" d="M8 34c30 0 44-2 62-12s30-12 42-12"></path>
    }
    .into_any(),
    FilterGlyphKind::Matched => view! {
      <path class="md-dsp-glyph-axis" d="M8 38h104"></path>
      <path
        class="md-dsp-glyph-noise"
        d="M8 32l8 3 6-2 8 4 7-3 8 2 8-1 7 3 8-4 8 2 7-3 9 1 8 2 8-3"
      ></path>
      <path class="md-dsp-glyph-peak" d="M46 36l14-24 14 24"></path>
    }
    .into_any(),
    FilterGlyphKind::Antialias => view! {
      <path class="md-dsp-glyph-axis" d="M8 40h104"></path>
      <path
        class="md-dsp-glyph-mask"
        d="M8 13h42c10 0 13 3 17 12s7 12 15 12h34"
      ></path>
    }
    .into_any(),
  };

  view! {
    <svg
      class="md-dsp-filter-glyph"
      viewBox="0 0 120 44"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {body}
    </svg>
  }
}
