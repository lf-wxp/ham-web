//! 规则卡与礼仪卡的 44 × 40 线性小字形（只画关系，不标尺寸或读数）。
//!
//! 字形是固定比例符号：盒宽按 `viewBox` 比例锁在卡片角落，不横向重绘。

use leptos::prelude::*;

/// 字形内部标记：边带镜像 / 高 ↔ 低 / 回环 / 三行一点 / 上升折线 / 双向箭头 / 八木与弧。
fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "sideband" => {
      r#"<path d="M22 4v32" stroke-dasharray="2 3"></path><rect x="6" y="10" width="12" height="8"></rect><rect x="26" y="22" width="12" height="8"></rect><path d="M18 14h4M22 26h4"></path>"#
    }
    "frequency" => {
      r#"<path d="M8 12h28M8 28h28" stroke-dasharray="2 3"></path><path d="M10 10l24 18"></path><path d="M30 26l4 2-2 4"></path>"#
    }
    "loop" => {
      r#"<path d="M12 20a10 10 0 0 1 20 0v4"></path><path d="M32 20v4l-3-3M12 20v4l3-3"></path><rect x="19" y="16" width="6" height="5" rx="1"></rect><path d="M8 30h28"></path>"#
    }
    "three" => {
      r#"<path d="M8 10h28M8 20h28M8 30h18"></path><circle cx="36" cy="30" r="2"></circle>"#
    }
    "priority" => {
      r#"<path d="M8 32V12M8 32h28"></path><path d="M14 26l7-7 5 4 9-11"></path><path d="M30 12h5v5"></path>"#
    }
    "duplex" => {
      r#"<path d="M10 16h20M26 11l5 5-5 5"></path><path d="M34 24H14M18 19l-5 5 5 5"></path>"#
    }
    _ => {
      r#"<path d="M22 6v26M15 10h14M12 16h20M16 22h12"></path><path d="M22 32l-5 4M22 32l5 4"></path><path d="M34 9a6 6 0 0 1 0 8"></path>"#
    }
  }
}

#[component]
pub(super) fn SoGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-so-glyph"
      viewBox="0 0 44 40"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=glyph_markup(kind)
    ></svg>
  }
}
