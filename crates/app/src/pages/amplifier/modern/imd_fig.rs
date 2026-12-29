//! 交调柱（Q2 / C4）：按 SVG 自身宽度重绘（显示高度封顶 92px）。
//!
//! 几何在 `ham_web_core::page_head_svg::pa_imd_geometry`：灰柱 = 多信号，紫柱 = 输出，
//! 金柱 = 交调产物；宽度超过 200 时柱宽与柱高不变，柱心按 92px 高度上限横向铺开。
//! 只画相对高度，不标频率、幅度或测试条件；整块 `aria-hidden`。

use ham_web_core::page_head_svg::pa_imd_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AmpImdFig() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| pa_imd_geometry(width.get()));

  view! {
    <div class="md-amp-imd" aria-hidden="true">
      <svg
        node_ref=glyph
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        focusable="false"
        inner_html=move || geo.with(|g| g.markup.clone())
      ></svg>
    </div>
  }
}
