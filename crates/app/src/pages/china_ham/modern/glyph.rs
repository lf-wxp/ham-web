//! 概念卡的 58 × 34 线条图示（只表示形态：轨道弧 / 线性转发器 / 信道矩阵 / 手台 + 执照）。
//!
//! 图示是固定比例小图：SVG 在 58 × 34 盒内按 `viewBox` 68 × 40 等比 `meet` 居中，
//! 不随宽度重绘；`pmr` 是 10 × 2 的信道矩阵（格数由 `pmr_channel_count()` 派生）。

use ham_web_core::china_ham::pmr_channel_count;
use leptos::prelude::*;

/// SVG 小图的内部标记（`orbit` / `transponder` / `ham`）。类名走 `md-chm-glyph-*`。
fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "orbit" => {
      r#"<path class="md-chm-glyph-axis" d="M4 33h60"></path><path class="md-chm-glyph-arc" d="M6 29C16 4 52 4 62 29"></path><rect class="md-chm-glyph-body" x="30" y="7" width="8" height="6" rx="1"></rect><path class="md-chm-glyph-line" d="M30 10H20M38 10h10"></path><circle class="md-chm-glyph-dot" cx="10" cy="25" r="1.8"></circle><circle class="md-chm-glyph-dot" cx="19" cy="16" r="1.8"></circle><circle class="md-chm-glyph-dot" cx="29" cy="11" r="1.8"></circle><circle class="md-chm-glyph-dot" cx="39" cy="11" r="1.8"></circle><circle class="md-chm-glyph-dot" cx="49" cy="16" r="1.8"></circle><circle class="md-chm-glyph-dot" cx="58" cy="25" r="1.8"></circle>"#
    }
    "transponder" => {
      r#"<path class="md-chm-glyph-line" d="M8 11h52M8 29h52"></path><path class="md-chm-glyph-arrow" d="M14 11l5-4M14 11l5 4M54 29l-5-4M54 29l-5 4"></path><path class="md-chm-glyph-dash" d="M34 11v18"></path><path class="md-chm-glyph-arc" d="M28 20c2-4 8-4 10 0"></path>"#
    }
    _ => {
      r#"<rect class="md-chm-glyph-body" x="24" y="4" width="20" height="32" rx="2"></rect><path class="md-chm-glyph-axis" d="M28 9h12M28 31h12"></path><path class="md-chm-glyph-line" d="M52 12v12M48 18l4-6 4 6"></path><circle class="md-chm-glyph-dot" cx="54" cy="30" r="3"></circle><path class="md-chm-glyph-dash" d="M50 30h8"></path>"#
    }
  }
}

#[component]
pub(super) fn ChmGlyph(kind: &'static str) -> impl IntoView {
  if kind == "pmr" {
    let cells = (0..pmr_channel_count())
      .map(|_| view! { <i></i> })
      .collect_view();
    return view! {
      <span class="md-chm-glyph-pmr" aria-hidden="true">
        <span class="md-chm-glyph-pmr-grid">{cells}</span>
      </span>
    }
    .into_any();
  }
  view! {
    <svg
      class="md-chm-glyph-svg"
      viewBox="0 0 68 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=glyph_markup(kind)
    ></svg>
  }
  .into_any()
}
