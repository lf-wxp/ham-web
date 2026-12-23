//! 传播方式形态示意图：地波贴地、天波折返、空间波视距直射、散射虚线 + 点。
//!
//! 只用 `currentColor` 与不透明度，不写死色值；只表达路径形态，不表示频率、距离、
//! 仰角或链路预算；装饰图形 `aria-hidden`，语义由卡片名称与说明承担。
//! 按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

const GROUND: &str = concat!(
  r#"<path d="M8 74h204" stroke="currentColor" stroke-opacity=".24"></path>"#,
  r#"<path d="M32 74V52" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="32" cy="49" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M39 55c24-6 44-2 62 4s40 6 58 0 24-4 34 0" stroke="currentColor""#,
  r#" stroke-width="1.8" stroke-linecap="round"></path>"#,
  r#"<path d="M39 63c26-4 48-2 64 3s40 5 58 0 22-3 32 0" stroke="currentColor""#,
  r#" stroke-opacity=".32" stroke-linecap="round"></path>"#,
  r#"<path d="M188 59l7 3-7 3" stroke="currentColor" stroke-width="1.8""#,
  r#" stroke-linecap="round" stroke-linejoin="round"></path>"#,
  r#"<path d="M8 86h204" stroke="currentColor" stroke-opacity=".12"></path>"#,
);

const SKY: &str = concat!(
  r#"<path d="M8 25h204" stroke="currentColor" stroke-opacity=".18"></path>"#,
  r#"<path d="M8 31h204" stroke="currentColor" stroke-opacity=".1" stroke-dasharray="4 5"></path>"#,
  r#"<path d="M32 74V54" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="32" cy="51" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M36 50l72-22 74 22" stroke="currentColor" stroke-width="1.8""#,
  r#" stroke-linejoin="round"></path>"#,
  r#"<path d="M108 28l5-4-6-3" stroke="currentColor" stroke-width="1.8""#,
  r#" stroke-linecap="round"></path>"#,
  r#"<path d="M182 74V54" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="182" cy="51" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M8 86h204" stroke="currentColor" stroke-opacity=".2"></path>"#,
);

const SPACE: &str = concat!(
  r#"<path d="M8 82c54-9 150-9 204 0" stroke="currentColor" stroke-opacity=".22"></path>"#,
  r#"<path d="M34 76V46" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="34" cy="43" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M186 76V46" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="186" cy="43" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M43 42h130" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 5"></path>"#,
  r#"<path d="M173 38l7 4-7 4" stroke="currentColor" stroke-width="1.8""#,
  r#" stroke-linecap="round" stroke-linejoin="round"></path>"#,
  r#"<path d="M43 49h130" stroke="currentColor" stroke-opacity=".16"></path>"#,
  r#"<path d="M10 16h200" stroke="currentColor" stroke-opacity=".08"></path>"#,
  r#"<path d="M10 22h200" stroke="currentColor" stroke-opacity=".06"></path>"#,
);

const SCATTER: &str = concat!(
  r#"<path d="M8 38h204" stroke="currentColor" stroke-opacity=".14" stroke-dasharray="5 5"></path>"#,
  r#"<path d="M34 76V54" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="34" cy="51" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M186 76V54" stroke="currentColor" stroke-width="2"></path>"#,
  r#"<circle cx="186" cy="51" r="3" fill="currentColor"></circle>"#,
  r#"<path d="M40 50l52-18 46 6 46 16" stroke="currentColor" stroke-width="1.8""#,
  r#" stroke-dasharray="5 5" stroke-linejoin="round"></path>"#,
  r#"<path d="M40 50c28 15 52 18 74 2s48-14 72 4" stroke="currentColor""#,
  r#" stroke-opacity=".3" stroke-dasharray="3 6"></path>"#,
  r#"<circle cx="91" cy="31" r="1.8" fill="currentColor"></circle>"#,
  r#"<circle cx="99" cy="27" r="1.3" fill="currentColor"></circle>"#,
  r#"<circle cx="112" cy="31" r="1.5" fill="currentColor"></circle>"#,
  r#"<circle cx="138" cy="37" r="1.4" fill="currentColor"></circle>"#,
  r#"<path d="M8 86h204" stroke="currentColor" stroke-opacity=".2"></path>"#,
);

#[component]
pub(super) fn PathGlyph(kind: &'static str) -> impl IntoView {
  // 地波是 `MODE_META[i].key` 的最后一个已知值，未知 key 与它共用同一形态；开发 / 测试期
  // 由断言把改名漏同步拦在本地，生产构建则回退地波，不让整张卡白屏。
  let markup = match kind {
    "sky" => SKY,
    "space" => SPACE,
    "scatter" => SCATTER,
    "ground" => GROUND,
    other => {
      debug_assert!(false, "Unknown mode glyph key: {other}");
      GROUND
    }
  };
  view! {
    <ResponsiveGlyph
      class="md-pr-glyph"
      base_width=220.0
      base_height=96.0
      markup=markup.to_owned()
    />
  }
}
