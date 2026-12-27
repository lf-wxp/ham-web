//! 01 垂直路径剖面 SVG（440 × 250，固定比例示意）：地面与排线、低架偶极、
//! 近乎垂直的上行 / 下行射线、电离层虚线、0–500 km 覆盖括号与架高括号。
//!
//! 只表达形态，不按距离比例，不表示仰角、场强、频率或链路预算；SVG 本身
//! `aria-hidden`，图说由外层 `role="img"` 的说明与图例承担。

use leptos::prelude::*;

const PATH_MARKUP: &str = concat!(
  r#"<path class="md-nvis-sky" d="M16 46h408M16 54h408"></path>"#,
  r#"<path class="md-nvis-ground" d="M16 200h408"></path>"#,
  r#"<path class="md-nvis-hatch" d="M32 200l-8 8M64 200l-8 8M96 200l-8 8M128 200l-8 8M160 200l-8 8M192 200l-8 8M224 200l-8 8M256 200l-8 8M288 200l-8 8M320 200l-8 8M352 200l-8 8M384 200l-8 8M416 200l-8 8"></path>"#,
  r#"<path class="md-nvis-mast" d="M220 200v-22"></path>"#,
  r#"<path class="md-nvis-wire" d="M196 178h48"></path>"#,
  r#"<path class="md-nvis-feed" d="M220 178v10"></path>"#,
  r#"<path class="md-nvis-beam md-nvis-beam--up" d="M216 176V52"></path>"#,
  r#"<path class="md-nvis-beam md-nvis-beam--down" d="M224 52v124"></path>"#,
  r#"<path class="md-nvis-beam-head" d="M212 52l4-9 4 9z"></path>"#,
  r#"<path class="md-nvis-reflect" d="M210 48q10-8 20 0"></path>"#,
  r#"<path class="md-nvis-cover" d="M60 214h320"></path>"#,
  r#"<path class="md-nvis-cover-tick" d="M60 208v12M380 208v12"></path>"#,
  r#"<path class="md-nvis-height" d="M258 178v22"></path>"#,
  r#"<path class="md-nvis-height-tick" d="M252 178h12M252 200h12"></path>"#,
  r#"<path class="md-nvis-height-guide" d="M244 178h14M220 178h38"></path>"#,
);

#[component]
pub(super) fn NvisPathSvg() -> impl IntoView {
  view! {
    <svg
      class="md-nvis-path-svg"
      viewBox="0 0 440 250"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=PATH_MARKUP
    ></svg>
  }
}
