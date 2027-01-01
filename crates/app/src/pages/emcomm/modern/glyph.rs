//! 六枚线稿字形（装饰）：30×24 画布，只用 `currentColor`，读屏跳过。
//!
//! - `ares`：盾形 + 双侧电波；`races`：证章卡 + 人像与横线；`emcomm`：发射塔 + 双侧电波；
//! - `station`：应急台站（机身 + 屏幕 + 旋钮 + 天线）；`repeater`：中继（桅杆 + 覆盖弧）；
//! - `nts`：报文单（纸框 + 字段行）。
//!
//! 图只表达「组织 / 节点 / 报文」的物件形态，不表示隶属、覆盖或距离。

use leptos::prelude::*;

#[component]
pub(super) fn EmcommGlyph(kind: &'static str) -> impl IntoView {
  if kind == "ares" {
    return view! {
      <svg class="md-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <path d="M15 3l9 3v7c0 5-4 7.5-9 9-5-1.5-9-4-9-9V6z" stroke="currentColor" stroke-width="1.3"></path>
        <path
          d="M11 10a6 6 0 0 0 0 5M15 8a8 8 0 0 0 0 9M19 10a6 6 0 0 1 0 5"
          stroke="currentColor"
          stroke-opacity=".55"
        ></path>
      </svg>
    }
    .into_any();
  }
  if kind == "races" {
    return view! {
      <svg class="md-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <rect x="4" y="6" width="22" height="14" rx="2" stroke="currentColor" stroke-width="1.3"></rect>
        <circle cx="10" cy="12" r="2.2" stroke="currentColor"></circle>
        <path d="M7 17c1.3-2.2 6.7-2.2 8 0" stroke="currentColor" stroke-opacity=".55"></path>
        <path d="M18 11h5M18 14h5M18 17h3" stroke="currentColor" stroke-opacity=".55"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "emcomm" {
    return view! {
      <svg class="md-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <path d="M15 22V8" stroke="currentColor" stroke-width="1.4"></path>
        <path d="M11 22h8" stroke="currentColor" stroke-opacity=".45"></path>
        <circle cx="15" cy="5" r="2" fill="currentColor"></circle>
        <path d="M9 9a8 8 0 0 0 0 8M21 9a8 8 0 0 1 0 8" stroke="currentColor" stroke-opacity=".6"></path>
        <path d="M6 6a13 13 0 0 0 0 14M24 6a13 13 0 0 1 0 14" stroke="currentColor" stroke-opacity=".35"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "station" {
    return view! {
      <svg class="md-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <rect x="4" y="8" width="18" height="11" rx="1.5" stroke="currentColor" stroke-width="1.3"></rect>
        <path d="M22 11h2v5h-2" stroke="currentColor" stroke-opacity=".55"></path>
        <path d="M8 11h6v4H8z" stroke="currentColor"></path>
        <path d="M17 11h3M17 14h3" stroke="currentColor" stroke-opacity=".55"></path>
        <path d="M15 8V3M12 3h6" stroke="currentColor" stroke-opacity=".55"></path>
        <path d="M8 22h12" stroke="currentColor" stroke-opacity=".3"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "repeater" {
    return view! {
      <svg class="md-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <path d="M15 22V9" stroke="currentColor" stroke-width="1.4"></path>
        <path d="M10 22h10" stroke="currentColor" stroke-opacity=".45"></path>
        <circle cx="15" cy="7" r="1.8" fill="currentColor"></circle>
        <path d="M8 9a8 8 0 0 0 0 8M22 9a8 8 0 0 1 0 8" stroke="currentColor" stroke-opacity=".6"></path>
        <path d="M5 6a13 13 0 0 0 0 14M25 6a13 13 0 0 1 0 14" stroke="currentColor" stroke-opacity=".35"></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg class="md-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="22" height="16" rx="1.5" stroke="currentColor" stroke-width="1.3"></rect>
      <path d="M8 8h6M18 8h4M8 12h6M18 12h4M8 16h14" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>
  }
  .into_any()
}
