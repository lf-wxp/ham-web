//! 关系图小字形（24 × 24）：操作员 / 电台 / 波形 / 时钟 / 经费 / 日志。
//!
//! 1.4px 描边的内联 SVG，`aria-hidden`、`focusable="false"`；固定正方形小图，
//! 由 CSS 按 18 / 16 / 15px 锁盒，不表示人数、型号、金额或频段。

use leptos::prelude::*;

#[component]
pub(super) fn DxpGlyph(kind: &'static str) -> impl IntoView {
  let body = match kind {
    "operator" => view! {
      <circle cx="12" cy="8" r="3.2"></circle>
      <path d="M5 20c.8-4 3.4-6 7-6s6.2 2 7 6"></path>
    }
    .into_any(),
    "radio" => view! {
      <rect x="4" y="7" width="16" height="12" rx="2"></rect>
      <path d="M8 11h5M8 15h3M16 11h1M16 15h1"></path>
    }
    .into_any(),
    "wave" => view! {
      <path d="M3 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-5 3.5-5"></path>
      <path d="M3 18h18"></path>
    }
    .into_any(),
    "clock" => view! {
      <circle cx="12" cy="12" r="8"></circle>
      <path d="M12 7v5l3 2"></path>
    }
    .into_any(),
    "fund" => view! {
      <path d="M4 8h16v10H4z"></path>
      <path d="M4 11h16"></path>
      <circle cx="12" cy="13" r="2"></circle>
    }
    .into_any(),
    _ => view! {
      <path d="M6 4h12v16H6z"></path>
      <path d="M9 8h6M9 12h6M9 16h4"></path>
    }
    .into_any(),
  };

  view! {
    <svg
      class="md-dxp-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  }
}
