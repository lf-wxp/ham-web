//! 拓扑图标：64×44 viewBox 的线框，渲染为 56×38 的 62×44 屏框。
//!
//! 只表示拓扑类型，不表示尺寸、角度或实际比例；所有图形 `aria-hidden`，
//! 读屏由名称与说明承担。

use leptos::prelude::*;

fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "efhw" => concat!(
      r#"<path class="md-pt-glyph-line" d="M6 20h36"></path>"#,
      r#"<circle class="md-pt-glyph-node" cx="6" cy="20" r="2.2"></circle>"#,
      r#"<rect class="md-pt-glyph-box" x="44" y="14" width="12" height="12"></rect>"#,
      r#"<path class="md-pt-glyph-line" d="M50 26v8M44 38h12"></path>"#,
    ),
    "loop" => concat!(
      r#"<circle class="md-pt-glyph-line" cx="30" cy="21" r="13"></circle>"#,
      r#"<path class="md-pt-glyph-line" d="M24 8v5M36 8v5"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M23 8h8M33 8h8"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M30 34v5"></path>"#,
    ),
    "beverage" => concat!(
      r#"<path class="md-pt-glyph-line" d="M6 19h46"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M6 19v7M2 26h8"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M40 14l6 5-6 5"></path>"#,
      r#"<circle class="md-pt-glyph-node" cx="52" cy="19" r="2.2"></circle>"#,
    ),
    "k9ay" => concat!(
      r#"<path class="md-pt-glyph-line" d="M32 6l13 15-13 15-13-15z"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M32 36v6M27 42h10"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M18 11l-5-4M46 11l5-4"></path>"#,
    ),
    "invv" => concat!(
      r#"<path class="md-pt-glyph-line" d="M32 6v30"></path>"#,
      r#"<path class="md-pt-glyph-line" d="M32 8L8 28M32 8l24 20"></path>"#,
      r#"<circle class="md-pt-glyph-node" cx="32" cy="8" r="2.2"></circle>"#,
      r#"<path class="md-pt-glyph-line" d="M27 36h10"></path>"#,
    ),
    _ => "",
  }
}

#[component]
pub(super) fn PtGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-pt-glyph-svg"
      viewBox="0 0 64 44"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=glyph_markup(kind)
    ></svg>
  }
}
