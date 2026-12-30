//! 要点字形（`viewBox` 44 × 40）：对准 / 口径 / 安全。
//!
//! 三枚小图只画关系（两台抛物面 + 虚线 + 十字 / 小弧 + 大弧 + 基线 / 警示三角），
//! 不标口径尺寸、距离、功率或频率；纯装饰（`aria-hidden`），按 `viewBox` 比例锁盒。

use leptos::prelude::*;

/// 一种字形的内部标记（颜色走 `currentColor`，由所在卡片的 `--mw-tone` 决定）。
pub(super) fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "aim" => {
      r#"<path d="M7 10c7 4 7 16 0 20M37 10c-7 4-7 16 0 20"></path><path d="M11 20h9M33 20h-9" stroke-dasharray="2 3"></path><circle cx="22" cy="20" r="3"></circle><path d="M22 14v2M22 24v2M16 20h2M26 20h2"></path>"#
    }
    "aperture" => {
      r#"<path d="M14 12c7 4 7 12 0 16M30 5c10 6 10 24 0 30"></path><path d="M18 20h12" stroke-dasharray="2 3"></path><path d="M10 32h24"></path>"#
    }
    "safety" => {
      r#"<path d="M22 5L40 35H4z"></path><path d="M22 15v10"></path><circle cx="22" cy="30" r="1"></circle>"#
    }
    _ => "",
  }
}

#[component]
pub(super) fn MwTipGlyph(kind: &'static str) -> impl IntoView {
  let markup = glyph_markup(kind);
  view! {
    <svg
      class="md-mw-tip-glyph"
      viewBox="0 0 44 40"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=markup
    ></svg>
  }
}
