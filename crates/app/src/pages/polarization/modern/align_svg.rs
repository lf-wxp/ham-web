//! 正交点表示意 SVG：260 × 140 固定 `viewBox`，按 `viewBox` 比例锁盒居中（纯装饰，`aria-hidden`）。
//!
//! 只表达「正交」这一种关系：水平矢量（行动色）+ 垂直矢量（蓝）+ 虚线直角弧与直角角标。

use leptos::prelude::*;

const ALIGN_SVG: &str = concat!(
  r#"<path class="md-pol-a-axis" d="M58 70h144M130 10v120"></path>"#,
  r#"<circle class="md-pol-a-ring" cx="130" cy="70" r="52"></circle>"#,
  r#"<path class="md-pol-a-h" d="M84 70h92"></path>"#,
  r#"<path class="md-pol-a-head" d="M84 70l7-4M84 70l7 4M176 70l-7-4M176 70l-7 4"></path>"#,
  r#"<path class="md-pol-a-v" d="M130 26v88"></path>"#,
  r#"<path class="md-pol-a-head" d="M130 26l-4 7M130 26l4 7M130 114l-4-7M130 114l4-7"></path>"#,
  r#"<path class="md-pol-a-arc" d="M158 70a28 28 0 0 0-28-28"></path>"#,
  r#"<path class="md-pol-a-corner" d="M130 82h12v-12"></path>"#,
  r#"<text class="md-pol-a-label" x="184" y="74">H</text>"#,
  r#"<text class="md-pol-a-label" x="138" y="20">V</text>"#,
);

#[component]
pub(super) fn PolAlignSvg() -> impl IntoView {
  view! {
    <svg
      class="md-pol-align-svg"
      viewBox="0 0 260 140"
      fill="none"
      aria-hidden="true"
      inner_html=ALIGN_SVG
    ></svg>
  }
}
