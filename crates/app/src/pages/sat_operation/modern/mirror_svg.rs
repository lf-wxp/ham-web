//! 倒置镜像条示意图：上行 USB / 下行 LSB 两条频率轴与交叉映射。
//!
//! 两条轴都按 LOW → HIGH 画；交叉虚线经过中间的卫星，表示上行高的一端对应下行低的一端。
//! 按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg::so_mirror_geometry`，
//! 走 `use_svg_size`）：网格、刻度与交叉线横向展开，卫星保持 16 × 14 原尺寸居中，
//! 标签字号不变；`<480` 由图内文字隐藏、以下方图例承接语义。

use ham_web_core::page_head_svg::so_mirror_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn SoMirrorSvg() -> impl IntoView {
  let figure = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(figure);
  let geo = Memo::new(move |_| so_mirror_geometry(width.get(), height.get()));

  view! {
    <div class="md-so-mirror-body">
      <svg
        class="md-so-mirror-svg"
        node_ref=figure
        viewBox=move || geo.with(|g| g.view_box.clone())
        role="img"
        aria-label=move || t("knowledge.so-mirror-aria")
        inner_html=move || geo.with(|g| g.markup.clone())
      ></svg>
    </div>
  }
}
