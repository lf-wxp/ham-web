//! 按元素盒子宽高比重绘的页内图例小图。
//!
//! `viewBox` 高度保持设计高度，宽度按 SVG 自身盒子的宽高比换算；内部标记按 x 展开，
//! 圆半径 / 文字字号 / 描边宽度不变（几何与纯函数在
//! `ham_web_core::page_head_svg::fit_svg_geometry`，DOM 尺寸由 `use_svg_size` 观察）。
//! 装饰图默认 `aria-hidden`；带读图说明的语义图传 `aria_label`，渲染为 `role="img"`。

use ham_web_core::page_head_svg::fit_svg_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;
use crate::ui::TextValue;

#[component]
pub fn ResponsiveGlyph(
  class: &'static str,
  base_width: f64,
  base_height: f64,
  markup: String,
  /// 语义图的无障碍名；不传时按装饰图处理（`aria-hidden="true"`）。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let fit = Memo::new(move |_| {
    fit_svg_geometry(base_width, base_height, width.get(), height.get(), &markup)
  });
  let view_box = move || fit.with(|geo| geo.view_box.clone());
  let inner = move || fit.with(|geo| geo.markup.clone());
  let named = aria_label.is_some();
  let label = aria_label;
  view! {
    <svg
      class=class
      viewBox=view_box
      fill="none"
      role=named.then_some("img")
      aria-hidden=(!named).then_some("true")
      aria-label=move || label.as_ref().map(TextValue::get)
      focusable="false"
      node_ref=glyph
      inner_html=inner
    ></svg>
  }
}
