//! 虚线航迹 + 小飞机 + 终点圆点：页头远征条与 D1 路线图共用一份。
//!
//! 宽度按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg` 的
//! `dxped_strip_track_geometry` / `dxped_route_track_geometry`）：航迹两端贴住节点、
//! 控制点按宽度展开，小飞机与终点圆点保持原尺寸与比例。装饰图 `aria-hidden`。

use ham_web_core::page_head_svg::{dxped_route_track_geometry, dxped_strip_track_geometry};
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn DxpRouteLine(kind: &'static str) -> impl IntoView {
  let node = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(node);
  let geo = Memo::new(move |_| {
    if kind == "strip" {
      dxped_strip_track_geometry(width.get(), height.get())
    } else {
      dxped_route_track_geometry(width.get(), height.get())
    }
  });
  let (dash, cy, r, plane_a, plane_b) = if kind == "strip" {
    ("3 4", "16", "2.4", "M3 9l17-6-5 6 5 6z", "M15 9h5")
  } else {
    ("3 5", "20", "2.6", "M3 10l18-7-5 7 5 7z", "M16 10h5")
  };

  view! {
    <svg
      class="md-dxp-track-svg"
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      focusable="false"
      node_ref=node
    >
      <path
        class="md-dxp-track-dash"
        d=move || geo.with(|g| g.path.clone())
        stroke-dasharray=dash
      ></path>
      <g class="md-dxp-track-plane" transform=move || geo.with(|g| g.plane.clone())>
        <path d=plane_a></path>
        <path d=plane_b></path>
      </g>
      <circle
        class="md-dxp-track-end"
        cx=move || geo.with(|g| g.end_x.clone())
        cy=cy
        r=r
      ></circle>
    </svg>
  }
}
