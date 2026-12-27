//! 建模链路的四枚微字形：40 × 24 固定图标，只表达一步的动作（线段 + 分段点 /
//! 频带 + 两条界标 / 上下两瓣 / 左右箭头），不承担读数。
//!
//! 颜色取所在行的 `data-tone` 变量（`--amt-tone` / `--line-strong`），
//! SVG 本身 `aria-hidden`，动作词在行内可见。

use leptos::prelude::*;

#[component]
pub(super) fn AmtPipelineGlyph(kind: &'static str) -> impl IntoView {
  let body = match kind {
    "model" => view! {
      <>
        <path class="md-amt-pipe-wire" d="M5 12h30"></path>
        <circle class="md-amt-pipe-dot" cx="12" cy="12" r="1.6"></circle>
        <circle class="md-amt-pipe-dot" cx="20" cy="12" r="1.6"></circle>
        <circle class="md-amt-pipe-dot" cx="28" cy="12" r="1.6"></circle>
        <path class="md-amt-pipe-mark" d="M5 5v14M35 5v14"></path>
      </>
    }
    .into_any(),
    "band" => view! {
      <>
        <path class="md-amt-pipe-axis" d="M4 12h32"></path>
        <path class="md-amt-pipe-mark" d="M13 6v12M27 6v12"></path>
        <path class="md-amt-pipe-band" d="M13 12h14"></path>
      </>
    }
    .into_any(),
    "solve" => view! {
      <>
        <path class="md-amt-pipe-axis" d="M20 20V4M6 12h28"></path>
        <path
          class="md-amt-pipe-lobe"
          d="M20 12c-5 0-9-2-9-6s4-6 9-6 9 2 9 6-4 6-9 6zM20 12c-5 0-9 2-9 6s4 6 9 6 9-2 9-6-4-6-9-6z"
        ></path>
      </>
    }
    .into_any(),
    "tune" => view! {
      <>
        <path class="md-amt-pipe-axis" d="M5 12h30"></path>
        <path class="md-amt-pipe-mark" d="M9 8v8M31 8v8"></path>
        <path class="md-amt-pipe-lobe" d="M13 8l5 4-5 4M27 8l-5 4 5 4"></path>
      </>
    }
    .into_any(),
    _ => ().into_any(),
  };
  view! {
    <svg
      class="md-amt-pipe-svg"
      viewBox="0 0 40 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  }
}
