//! 工位字形（`viewBox` 24 × 20）：电瓶 / 天线 / 磁环 / 接地。
//!
//! 四枚小图只画类型（电瓶壳体与极柱 / 车顶天线与底座 / 磁环波形与环 / 接地符号），
//! 不标型号、线径、安培数或增益；纯装饰（`aria-hidden`），按 `viewBox` 比例锁盒。

use leptos::prelude::*;

/// 一种字形的内部标记（颜色走 `currentColor`，由所在卡片的 `--mob-tone` 决定）。
pub(super) fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "battery" => {
      r#"<rect x="3" y="6" width="16" height="10" rx="1.5"/><path d="M19 9h3v4h-3M6 4v2M16 4v2M7 11h3M14 11h3"/>"#
    }
    "antenna" => r#"<path d="M12 4v13"/><path d="M6 9l6-5 6 5"/><path d="M8 17h8M6 20h12"/>"#,
    "choke" => r#"<path d="M3 10c2-4 4 4 6 0s4 4 6 0 4 4 6 0"/><circle cx="12" cy="16" r="2.5"/>"#,
    "earth" => r#"<path d="M12 3v9"/><path d="M6 12h12M8 15h8M10 18h4"/>"#,
    _ => "",
  }
}

#[component]
pub(super) fn MobBayGlyph(kind: &'static str) -> impl IntoView {
  let markup = glyph_markup(kind);
  view! {
    <svg
      class="md-mob-glyph"
      viewBox="0 0 24 20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=markup
    ></svg>
  }
}
