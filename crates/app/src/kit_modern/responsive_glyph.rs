//! 按元素盒子宽高比重绘的页内图例小图。
//!
//! `viewBox` 高度保持设计高度，宽度按 SVG 自身盒子的宽高比换算；内部标记按 x 展开，
//! 圆半径 / 文字字号 / 描边宽度不变（几何与纯函数在
//! `ham_web_core::page_head_svg::fit_svg_geometry`，DOM 尺寸由 `use_svg_size` 观察）。

use ham_web_core::page_head_svg::fit_svg_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;

#[component]
pub fn ResponsiveGlyph(
  class: &'static str,
  base_width: f64,
  base_height: f64,
  markup: String,
) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let fit = Memo::new(move |_| {
    fit_svg_geometry(base_width, base_height, width.get(), height.get(), &markup)
  });
  let view_box = move || fit.with(|geo| geo.view_box.clone());
  let inner = move || fit.with(|geo| geo.markup.clone());
  view! {
    <svg
      class=class
      viewBox=view_box
      fill="none"
      aria-hidden="true"
      node_ref=glyph
      inner_html=inner
    ></svg>
  }
}
