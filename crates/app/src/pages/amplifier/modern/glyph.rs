//! 末级功放台与链路站的矩形符号（`viewBox` 24 × 20）：低功率输入 / 末级 PA / 天线。
//!
//! 只画器件位置与方向，不标增益、瓦数或频率；符号是纯装饰（`aria-hidden`），
//! 站名由旁边的文字给出。符号按 `viewBox` 比例锁盒，不横向拉伸。

use leptos::prelude::*;

/// 一种符号的内部标记（颜色走 `currentColor`，由所在节点的 `--amp-tone` 决定）。
pub(super) fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "input" => r#"<path d="M2 10c2.5-5 5-5 7.5 0s5 5 7.5 0 4-5 5 0"/>"#,
    "pa" => r#"<path d="M3 4l13 6-13 6z"/><path d="M18 5v10"/><path d="M18 10h4"/>"#,
    "antenna" => r#"<path d="M12 3v14"/><path d="M6 8l6-5 6 5"/><path d="M8 19h8"/>"#,
    _ => "",
  }
}

#[component]
pub(super) fn AmpGlyph(kind: &'static str) -> impl IntoView {
  let markup = glyph_markup(kind);
  view! {
    <svg
      class="md-amp-glyph"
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
