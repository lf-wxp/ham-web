//! 计数对象字形：7 枚 24px 线性小图，只画对象类别，不标数量、不替代文字。
//!
//! 路径取自设计板 `S9.awGlyph`（`viewBox 0 0 32 32`，1.5 描边）；装饰用 `aria-hidden`。

use leptos::prelude::*;

/// 单个字形的内部图元（`kind` 来自 `ham_web_core::awards::AwardMeta::glyph`）。
fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "entity" => {
      r#"<circle cx="16" cy="16" r="10"/><path d="M16 6v20M6 16h20"/><circle cx="16" cy="16" r="2.5"/>"#
    }
    "zone" => {
      r#"<circle cx="16" cy="16" r="10"/><path d="M6 12h20M6 20h20"/><path d="M16 6c-4 4-4 16 0 20"/>"#
    }
    "state" => {
      r#"<path d="M16 5l3.2 6.8 7.3.9-5.4 5 1.4 7.2-6.5-3.6-6.5 3.6 1.4-7.2-5.4-5 7.3-.9z"/>"#
    }
    "continent" => {
      r#"<circle cx="16" cy="16" r="10"/><path d="M6 16h20"/><path d="M16 6c4 4 4 16 0 20"/>"#
    }
    "island" => {
      r#"<path d="M4 24c4-3 8-3 12 0s8 3 12 0"/><path d="M4 29c4-3 8-3 12 0s8 3 12 0"/><circle cx="20" cy="14" r="4"/><path d="M20 10V6"/>"#
    }
    "grid" => r#"<path d="M6 6h8v8H6zM18 6h8v8h-8zM6 18h8v8H6zM18 18h8v8h-8z"/>"#,
    "prefix" => r#"<path d="M6 9h12l9 7-9 7H6z"/><path d="M13 9l6 14"/>"#,
    _ => "",
  }
}

#[component]
pub(super) fn AwGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-aw-obj-glyph"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=glyph_markup(kind)
    ></svg>
  }
}
