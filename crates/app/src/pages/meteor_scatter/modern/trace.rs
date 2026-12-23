//! 余迹剖面：340×138 示意小图，两端地面站的波束在 90–105 km 余迹区相交，
//! 流星划痕穿过交点，四枚火花点落在线附近。
//!
//! 只表达「两端波束在余迹区相交」的形态；不表示频率、距离、仰角、路径损耗或链路预算。
//! 装饰图形 `aria-hidden`。按 SVG 自身盒子的宽高比重绘（几何在
//! `ham_web_core::page_head_svg::fit_svg_geometry`）：横向随容器展开，
//! 圆点与文字保持原尺寸与比例；CSS 负责描边与 `vector-effect: non-scaling-stroke`。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

const MS_TRACE_MARKUP: &str = concat!(
  r#"<rect class="md-ms-trace-band" x="0" y="30" width="340" height="48" rx="2"></rect>"#,
  r#"<path class="md-ms-trace-guide" d="M0 30h340"></path>"#,
  r#"<path class="md-ms-trace-guide" d="M0 78h340"></path>"#,
  r#"<path class="md-ms-trace-mid" d="M0 54h340"></path>"#,
  r#"<path class="md-ms-trace-ground" d="M0 118h340"></path>"#,
  r#"<path class="md-ms-trace-beam" d="M34 114L166 54"></path>"#,
  r#"<path class="md-ms-trace-beam" d="M306 114L174 54"></path>"#,
  r#"<path class="md-ms-trace-mast" d="M34 118v-8 M306 118v-8"></path>"#,
  r#"<path class="md-ms-trace-streak" d="M146 34l44 34"></path>"#,
  r#"<circle class="md-ms-trace-dot" cx="170" cy="54" r="2.6"></circle>"#,
  r#"<circle class="md-ms-trace-dot" cx="190" cy="68" r="1.8"></circle>"#,
  r#"<circle class="md-ms-trace-dot" cx="180" cy="61" r="1.2"></circle>"#,
  r#"<circle class="md-ms-trace-dot" cx="199" cy="52" r="1"></circle>"#,
  r#"<text class="md-ms-trace-t" x="8" y="26">105 km</text>"#,
  r#"<text class="md-ms-trace-t" x="8" y="92">90 km</text>"#,
  r#"<text class="md-ms-trace-t md-ms-trace-t--mid" x="244" y="50">95 km</text>"#,
  r#"<text class="md-ms-trace-t" x="34" y="132" text-anchor="middle">A</text>"#,
  r#"<text class="md-ms-trace-t" x="306" y="132" text-anchor="middle">B</text>"#,
);

#[component]
pub(super) fn MsTrace() -> impl IntoView {
  view! {
    <ResponsiveGlyph
      class="md-ms-trace-svg"
      base_width=340.0
      base_height=138.0
      markup=MS_TRACE_MARKUP.to_owned()
    />
  }
}
