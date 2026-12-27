//! 04 对象册的对象字形：天线 / 滤波器 / 馈线 / 放大器 / 巴伦（44×40 线框）。
//!
//! 字形只作记忆锚点，不表示测量结果；纯装饰 `aria-hidden`，对象名由行内 `h3` 承载。
//! 路径取值沿用设计板 `pg_vna.js` 的 `S9.vnaGlyph`。

use leptos::prelude::*;

fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "antenna" => {
      r#"<path d="M22 34V10M22 18L12 10M22 18l10-8M22 26L10 34M22 26l12 8M22 34l-6 4M22 34l6 4"></path>"#
    }
    "filter" => concat!(
      r#"<rect x="6" y="10" width="32" height="20" rx="2"></rect>"#,
      r#"<path d="M10 26c4 0 5-12 9-12h6c4 0 5 12 9 12"></path>"#,
    ),
    "feedline" => concat!(
      r#"<path d="M4 20h14M26 20h14"></path>"#,
      r#"<path d="M18 14l4 6-4 6M26 14l-4 6 4 6"></path>"#,
    ),
    "amp" => concat!(
      r#"<path d="M10 8L34 20L10 32z"></path>"#,
      r#"<path d="M4 20h6M34 20h6"></path>"#,
    ),
    "balun" => concat!(
      r#"<path d="M14 8c-6 2-6 8 0 10s6 8 0 10"></path>"#,
      r#"<path d="M30 8c6 2 6 8 0 10s-6 8 0 10"></path>"#,
      r#"<path d="M22 8v24"></path>"#,
    ),
    _ => "",
  }
}

#[component]
pub(super) fn VnaDutGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-vna-glyph-svg"
      viewBox="0 0 44 40"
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
