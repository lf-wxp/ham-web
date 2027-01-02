//! 装包物件线稿字形（装饰）：24 × 24 画布，只用 `currentColor`，读屏跳过。
//!
//! 六枚字形只画物件形态（电台 / 天线 / 电池 / 电源 / 防雨 / 饮水），不标型号、容量、
//! 重量或数量。

use leptos::prelude::*;

#[component]
pub(super) fn PortablePackGlyph(kind: &'static str) -> impl IntoView {
  if kind == "radio" {
    return view! {
      <svg
        class="md-por-pack-glyph"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="3" y="7" width="18" height="12" rx="2"></rect>
        <path d="M7 7V4M9 4h6"></path>
        <circle cx="8" cy="13" r="2"></circle>
        <path d="M14 12h4M14 15h4"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "antenna" {
    return view! {
      <svg
        class="md-por-pack-glyph"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 3v14"></path>
        <path d="M6 8l6-5 6 5"></path>
        <path d="M8 20h8"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "battery" {
    return view! {
      <svg
        class="md-por-pack-glyph"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="4" y="7" width="16" height="10" rx="1.5"></rect>
        <path d="M20 10h2v4h-2M7 5v2M17 5v2"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "power" {
    return view! {
      <svg
        class="md-por-pack-glyph"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M13 3L5 14h6l-1 7 8-11h-6z"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "rain" {
    return view! {
      <svg
        class="md-por-pack-glyph"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M6 11a4 4 0 1 1 1-7 5 5 0 0 1 9 1 3 3 0 0 1 1 6z"></path>
        <path d="M8 16l-1 3M12 16l-1 3M16 16l-1 3"></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg
      class="md-por-pack-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"></path>
    </svg>
  }
  .into_any()
}
