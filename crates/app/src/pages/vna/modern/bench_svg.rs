//! 页头双端口测试台小图：320×156，按 SVG 自身宽度重绘（显示高度封顶 165px）。
//!
//! 几何在 `ham_web_core::page_head_svg::vna_bench_geometry`：宽度超过 320 时 viewBox 按
//! 165px 高度上限横向展开，P1 锚左、P2 锚右、DUT 居中，方框、箭头与文字保持原尺寸，
//! 只拉伸三条路径线与 S11 / S21 标签的中点。

use ham_web_core::page_head_svg::vna_bench_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn VnaBenchSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| vna_bench_geometry(width.get()));

  view! {
    <svg
      class="md-vna-bench-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      role="img"
      aria-label=move || t("knowledge.vna-bench-aria")
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
