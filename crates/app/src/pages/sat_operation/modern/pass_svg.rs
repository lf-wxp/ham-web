//! 页头过境窗示意图：AOS → TCA → LOS 弧线与地面站虚线。
//!
//! 只画相位与指向关系，不标时间、仰角、轨道或频点。窄屏页头右栏落到页头下方铺满整宽时，
//! 按 SVG 自身宽度重绘 `viewBox` 与路径（几何在 `ham_web_core::page_head_svg::so_pass_geometry`，
//! 走 `use_svg_width`）：弧线与网格横向展开、高度不超过 176px，卫星与地面站图标保持原尺寸。

use ham_web_core::page_head_svg::so_pass_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn SoPassSvg() -> impl IntoView {
  let figure = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(figure);
  let geo = Memo::new(move |_| so_pass_geometry(width.get()));

  view! {
    <div class="md-so-pass-body">
      <svg
        class="md-so-pass-svg"
        node_ref=figure
        viewBox=move || geo.with(|g| g.view_box.clone())
        role="img"
        aria-label=move || t("knowledge.so-pass-aria")
        inner_html=move || geo.with(|g| g.markup.clone())
      ></svg>
    </div>
  }
}
