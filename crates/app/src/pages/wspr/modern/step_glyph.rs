//! 报告链四站的小字形：天线 / 收信 / 上传 / 读图；装饰图形 `aria-hidden`。

use ham_web_core::wspr::WpStepGlyph as StepKind;
use leptos::prelude::*;

#[component]
pub(super) fn WpStepGlyph(kind: StepKind) -> impl IntoView {
  match kind {
    StepKind::Tx => view! {
      <svg class="md-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M14 24V9" stroke="currentColor" stroke-width="1.6"></path>
        <path d="M9 24h10" stroke="currentColor" stroke-opacity=".4"></path>
        <circle cx="14" cy="6" r="2.2" fill="currentColor"></circle>
        <path d="M9 10a8 8 0 0 1 10 0M6 6a13 13 0 0 1 16 0" stroke="currentColor" stroke-opacity=".5"></path>
      </svg>
    }
    .into_any(),
    StepKind::Rx => view! {
      <svg class="md-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M14 23V10" stroke="currentColor" stroke-width="1.6"></path>
        <path d="M9 23h10" stroke="currentColor" stroke-opacity=".4"></path>
        <path d="M7 9a10 10 0 0 1 14 0" stroke="currentColor" stroke-opacity=".55"></path>
        <path d="M10 12a6 6 0 0 1 8 0" stroke="currentColor" stroke-opacity=".35"></path>
        <circle cx="14" cy="6" r="2" fill="currentColor"></circle>
      </svg>
    }
    .into_any(),
    StepKind::View => view! {
      <svg class="md-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M6 6h16v16H6z" stroke="currentColor" stroke-opacity=".4"></path>
        <path d="M9 17l3-3 3 2 4-5" stroke="currentColor" stroke-width="1.5"></path>
        <path d="M17 11h3v3" stroke="currentColor" stroke-width="1.5"></path>
      </svg>
    }
    .into_any(),
    StepKind::Map => view! {
      <svg class="md-wp-path-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M4 5h20v18H4z" stroke="currentColor" stroke-opacity=".4"></path>
        <path d="M4 11h20M4 17h20M11 5v18M18 5v18" stroke="currentColor" stroke-opacity=".18"></path>
        <circle cx="8" cy="14" r="1.5" fill="currentColor"></circle>
        <circle cx="15" cy="8" r="1.5" fill="currentColor"></circle>
        <circle cx="22" cy="20" r="1.5" fill="currentColor"></circle>
      </svg>
    }
    .into_any(),
  }
}
