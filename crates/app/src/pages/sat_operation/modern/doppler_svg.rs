//! 多普勒方向屏示意图：偏高 → 归零 → 偏低与 AOS / TCA / LOS 三站。
//!
//! 曲线只画方向，刻度不表示真实 Hz 值；三站下方的读法注（偏高 · 向上微调 / 归零 · 标称 /
//! 偏低 · 向下微调）用 HTML 排在图下，保证窄屏字号可读。按 SVG 自身盒子的宽高比重绘
//! （几何在 `ham_web_core::page_head_svg::so_doppler_geometry`，走 `use_svg_size`）：
//! 网格、曲线与导引线横向展开，站标圆点与箭头保持原尺寸。

use ham_web_core::page_head_svg::so_doppler_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn SoDopplerSvg() -> impl IntoView {
  let figure = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(figure);
  let geo = Memo::new(move |_| so_doppler_geometry(width.get(), height.get()));

  view! {
    <div class="md-so-scope-body">
      <svg
        class="md-so-dop-svg"
        node_ref=figure
        viewBox=move || geo.with(|g| g.view_box.clone())
        role="img"
        aria-label=move || t("knowledge.so-doppler-aria")
        inner_html=move || geo.with(|g| g.markup.clone())
      ></svg>
    </div>
  }
}
