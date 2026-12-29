//! 1dB 压缩曲线（Q2 / C3）：按 SVG 自身宽度重绘（显示高度封顶 92px）。
//!
//! 几何在 `ham_web_core::page_head_svg::pa_comp_geometry`：宽度超过 200 时 viewBox 按
//! 92px 高度上限横向展开；虚线为线性延长、实线为实际增益，末端竖向短线表示 1 dB 差。
//! 只画方向，不标 dB 值、频率或测试条件；整块 `aria-hidden`。

use ham_web_core::page_head_svg::pa_comp_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AmpCompFig() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| pa_comp_geometry(width.get()));

  view! {
    <div class="md-amp-comp" aria-hidden="true">
      <svg
        node_ref=glyph
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
        inner_html=move || geo.with(|g| g.markup.clone())
      ></svg>
    </div>
  }
}
