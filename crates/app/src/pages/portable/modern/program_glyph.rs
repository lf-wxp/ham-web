//! 项目场地线稿字形（装饰）：24 × 20 画布，只用 `currentColor`，读屏跳过。
//!
//! - `summit`：山形；`park`：树形；`reserve`：保护区分支与叶片。
//!
//! 字形只表示场地类型（山峰 / 公园 / 保护区），不标海拔或积分。

use leptos::prelude::*;

#[component]
pub(super) fn PortableProgramGlyph(kind: &'static str) -> impl IntoView {
  if kind == "summit" {
    return view! {
      <svg
        class="md-por-glyph"
        viewBox="0 0 24 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M2 17l7-11 4 6 2-3 7 8z"></path>
        <path d="M7 11l2-3 2 3"></path>
        <path d="M2 17h20"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "park" {
    return view! {
      <svg
        class="md-por-glyph"
        viewBox="0 0 24 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 3v14"></path>
        <path d="M12 6l-5 5h10z"></path>
        <path d="M12 10l-6 6h12z"></path>
        <path d="M5 19h14"></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg
      class="md-por-glyph"
      viewBox="0 0 24 20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 17c3-1 5-4 8-4s5 3 8 4"></path>
      <path d="M12 13V7"></path>
      <path d="M12 9c-2 0-3-1-3-3 2 0 3 1 3 3z"></path>
      <path d="M12 11c2 0 3-1 3-3-2 0-3 1-3 3z"></path>
    </svg>
  }
  .into_any()
}
