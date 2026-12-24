//! 概念卡右上角的小字形：只表达「功率读数 / 信标脉冲 / 传播图」三种形态，
//! 不表示频率、功率数值、台站数量或覆盖范围；装饰图形 `aria-hidden`。

use ham_web_core::wspr::WpGlyphKind;
use leptos::prelude::*;

#[component]
pub(super) fn WpConceptGlyph(kind: WpGlyphKind) -> impl IntoView {
  match kind {
    WpGlyphKind::Power => view! {
      <svg class="md-wp-glyph-svg" viewBox="0 0 34 26" fill="none" aria-hidden="true">
        <path d="M3 21h28" stroke="currentColor" stroke-opacity=".28"></path>
        <path d="M8 21V8" stroke="currentColor" stroke-width="1.6"></path>
        <circle cx="8" cy="5.5" r="2.2" fill="currentColor"></circle>
        <path d="M14 21v-7M20 21v-4M26 21v-2" stroke="currentColor" stroke-opacity=".55"></path>
      </svg>
    }
    .into_any(),
    WpGlyphKind::Beacon => view! {
      <svg class="md-wp-glyph-svg" viewBox="0 0 34 26" fill="none" aria-hidden="true">
        <circle cx="6" cy="13" r="2.2" fill="currentColor"></circle>
        <path d="M11 8a8 8 0 0 1 0 10" stroke="currentColor" stroke-width="1.4"></path>
        <path d="M15 5a13 13 0 0 1 0 16" stroke="currentColor" stroke-opacity=".65" stroke-width="1.2"></path>
        <path d="M19 2a18 18 0 0 1 0 22" stroke="currentColor" stroke-opacity=".3" stroke-width="1"></path>
        <path d="M27 13h4" stroke="currentColor" stroke-opacity=".28"></path>
      </svg>
    }
    .into_any(),
    WpGlyphKind::Map => view! {
      <svg class="md-wp-glyph-svg" viewBox="0 0 34 26" fill="none" aria-hidden="true">
        <path d="M4 4h26v18H4z" stroke="currentColor" stroke-opacity=".35"></path>
        <path d="M4 10h26M4 16h26M13 4v18M22 4v18" stroke="currentColor" stroke-opacity=".18"></path>
        <circle cx="9" cy="13" r="1.6" fill="currentColor"></circle>
        <circle cx="18" cy="7" r="1.6" fill="currentColor"></circle>
        <circle cx="26" cy="19" r="1.6" fill="currentColor"></circle>
      </svg>
    }
    .into_any(),
  }
}
