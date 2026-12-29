//! 双链仪的站形符号（`viewBox` 24 × 20）：接收链 5 种 + 发射链 4 种 + 天线。
//!
//! 只画链路位置的形态印象，不标频率、增益、功率或元件值；符号是纯装饰
//! （`aria-hidden`），站名由旁边的文字给出。符号按 `viewBox` 比例锁盒，不横向拉伸。

use leptos::prelude::*;

/// 一种符号的内部标记（颜色走 `currentColor`，由站所在链路的 `--lane-tone` 决定）。
pub(super) fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "demod" => concat!(
      r#"<rect x="3" y="5" width="18" height="10" rx="1.5"/>"#,
      r#"<path d="M6 10c1-2 2-2 3 0s2 2 3 0 2-2 3 0 2 2 3 0"/>"#,
    ),
    "if" => concat!(
      r#"<rect x="2" y="5" width="20" height="10" rx="1.5"/>"#,
      r#"<path d="M6 5v10M10 5v10M14 5v10M18 5v10"/>"#,
    ),
    "mixer" => r#"<circle cx="12" cy="10" r="6"/><path d="M9 7l6 6M15 7l-6 6"/>"#,
    "image" => concat!(
      r#"<path d="M3 10h4l3-5 3 5h7" stroke-dasharray="2 3"/>"#,
      r#"<path d="M3 15h17" stroke-dasharray="2 3"/>"#,
    ),
    "frontend" => r#"<path d="M3 5h18M5 9h14M7 13h10M9 17h6"/>"#,
    "mic" => concat!(
      r#"<rect x="9" y="3" width="6" height="9" rx="3"/>"#,
      r#"<path d="M6 10a6 6 0 0 0 12 0M12 16v3M8 19h8"/>"#,
    ),
    "driver" => r#"<path d="M4 4l12 6-12 6z"/>"#,
    "pa" => r#"<path d="M3 4l14 6-14 6z"/><path d="M19 5v10"/>"#,
    "swr" => concat!(
      r#"<rect x="3" y="4" width="18" height="12" rx="2"/>"#,
      r#"<path d="M7 10h10M12 6v8M7 16v3M17 16v3"/>"#,
    ),
    "antenna" => r#"<path d="M12 3v14"/><path d="M6 8l6-5 6 5"/><path d="M8 19h8"/>"#,
    _ => "",
  }
}

#[component]
pub(super) fn TrxGlyph(kind: &'static str) -> impl IntoView {
  let markup = glyph_markup(kind);
  view! {
    <svg
      class="md-trx-glyph"
      viewBox="0 0 24 20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=markup
    ></svg>
  }
}
