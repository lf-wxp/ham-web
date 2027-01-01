//! 环形天线字形：同一路径按 `sm` / `lg` 原尺寸显示，只表示「较小 / 较大」的尺寸差异，
//! 不按波长比例，也不表示增益或方向图。

use leptos::prelude::*;

use super::labels::loop_aria_text;

#[component]
pub(super) fn BandLoop(size: &'static str) -> impl IntoView {
  view! {
    <span
      class="md-ardf-loop"
      data-size=size
      role="img"
      aria-label=move || loop_aria_text(size)
    >
      <svg viewBox="0 0 64 56" fill="none" aria-hidden="true">
        <path d="M32 8 50 27 32 46 14 27z" stroke="currentColor" stroke-width="1.4"></path>
        <path d="M32 46v5M26 51h12" stroke="currentColor" stroke-opacity=".5"></path>
        <circle cx="32" cy="8" r="2" fill="currentColor"></circle>
        <path d="M32 8V3" stroke="currentColor" stroke-opacity=".6"></path>
      </svg>
    </span>
  }
}
