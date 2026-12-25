//! 极化板的波前字形：64 × 64 外环 + 虚线十字轴 + 四条电场轨迹之一（纯装饰，`aria-hidden`）。
//!
//! 字形只表达电场在波前平面上的形态，不表示场强、轴比或增益。

use leptos::prelude::*;

const GLYPH_HORIZONTAL: &str = concat!(
  r#"<circle class="md-pol-g-ring" cx="32" cy="32" r="27"></circle>"#,
  r#"<path class="md-pol-g-axis" d="M5 32h54M32 5v54"></path>"#,
  r#"<path class="md-pol-g-vector" d="M13 32h38"></path>"#,
  r#"<path class="md-pol-g-head" d="M13 32l7-4M13 32l7 4M51 32l-7-4M51 32l-7 4"></path>"#,
);

const GLYPH_VERTICAL: &str = concat!(
  r#"<circle class="md-pol-g-ring" cx="32" cy="32" r="27"></circle>"#,
  r#"<path class="md-pol-g-axis" d="M5 32h54M32 5v54"></path>"#,
  r#"<path class="md-pol-g-vector" d="M32 13v38"></path>"#,
  r#"<path class="md-pol-g-head" d="M32 13l-4 7M32 13l4 7M32 51l-4-7M32 51l4-7"></path>"#,
);

const GLYPH_CIRCULAR: &str = concat!(
  r#"<circle class="md-pol-g-ring" cx="32" cy="32" r="27"></circle>"#,
  r#"<path class="md-pol-g-axis" d="M5 32h54M32 5v54"></path>"#,
  r#"<circle class="md-pol-g-vector" cx="32" cy="32" r="17"></circle>"#,
  r#"<path class="md-pol-g-head" d="M43 19l6-1-1 6"></path>"#,
);

const GLYPH_ELLIPTICAL: &str = concat!(
  r#"<circle class="md-pol-g-ring" cx="32" cy="32" r="27"></circle>"#,
  r#"<path class="md-pol-g-axis" d="M5 32h54M32 5v54"></path>"#,
  r#"<ellipse class="md-pol-g-vector" cx="32" cy="32" rx="22" ry="9" transform="rotate(-24 32 32)"></ellipse>"#,
  r#"<path class="md-pol-g-head" d="M47 19l5 2-3 5"></path>"#,
);

const GLYPHS: [&str; 4] = [
  GLYPH_HORIZONTAL,
  GLYPH_VERTICAL,
  GLYPH_CIRCULAR,
  GLYPH_ELLIPTICAL,
];

#[component]
pub(super) fn PolTypeGlyph(index: usize) -> impl IntoView {
  let Some(inner) = GLYPHS.get(index).copied() else {
    return ().into_any();
  };
  view! {
    <span class="md-pol-type-glyph">
      <svg
        class="md-pol-g-svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        inner_html=inner
      ></svg>
    </span>
  }
  .into_any()
}
