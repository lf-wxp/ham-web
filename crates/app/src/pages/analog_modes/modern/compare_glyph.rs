//! 模拟 vs 数字波形示意（装饰）：连续正弦 vs 离散阶梯 / 方波。
//!
//! 只用于区分两类模式，不表示具体调制参数；读屏跳过（`aria-hidden`），
//! 语义由旁边的标题与正文承担。按 SVG 自身盒子的宽高比重绘
//! （几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn CompareGlyph(#[prop(optional)] digital: bool) -> impl IntoView {
  let markup = if digital {
    concat!(
      r#"<path d="M2 30H14V14H26V36H38V8H50V26H62V18H74V34H86V22H94""#,
      r#" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path>"#,
    )
  } else {
    concat!(
      r#"<path d="M2 22C10 6 18 6 26 22S42 38 50 22S66 6 74 22S86 30 94 22""#,
      r#" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>"#,
    )
  };
  view! {
    <ResponsiveGlyph
      class="md-am-compare-glyph"
      base_width=96.0
      base_height=44.0
      markup=markup.to_owned()
    />
  }
}
