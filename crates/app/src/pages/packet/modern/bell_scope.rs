//! Bell 202 的 AFSK 双音示波屏：上 mark、下 space，两行不同周期的正弦波。
//!
//! 波形只示意两种音高（mark 1200 Hz / space 2200 Hz），不是实测频谱；整块装饰
//! `aria-hidden`，标签文本仍可见。两行波形按 SVG 自身宽高比重绘（几何在
//! `ham_web_core::page_head_svg::packet_bell_geometry`），不再横向拉伸。

use ham_web_core::packet::PACKET_MODEMS;
use ham_web_core::page_head_svg::packet_bell_geometry;
use leptos::prelude::*;
use leptos::svg;

use super::translated;
use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn BellScope() -> impl IntoView {
  // 与调制卡标签共用同一组取值，避免屏内标签与卡片标签互相矛盾。
  let mark = translated(PACKET_MODEMS[0].tags[0]);
  let space = translated(PACKET_MODEMS[0].tags[1]);
  let mark_svg = NodeRef::<svg::Svg>::new();
  let space_svg = NodeRef::<svg::Svg>::new();
  let (mark_w, mark_h) = use_svg_size(mark_svg);
  let (space_w, space_h) = use_svg_size(space_svg);
  let mark_geo = Memo::new(move |_| packet_bell_geometry(mark_w.get(), mark_h.get()));
  let space_geo = Memo::new(move |_| packet_bell_geometry(space_w.get(), space_h.get()));

  view! {
    <div class="md-pkt-afsk" aria-hidden="true">
      <div class="md-pkt-afsk-row">
        <span class="md-pkt-afsk-label md-mono">{mark}</span>
        <svg
          class="md-pkt-afsk-wave"
          viewBox=move || mark_geo.with(|g| g.view_box.clone())
          fill="none"
          aria-hidden="true"
          node_ref=mark_svg
        >
          <path d=move || mark_geo.with(|g| g.mark.clone())></path>
        </svg>
      </div>
      <div class="md-pkt-afsk-row" data-tone="space">
        <span class="md-pkt-afsk-label md-mono">{space}</span>
        <svg
          class="md-pkt-afsk-wave"
          viewBox=move || space_geo.with(|g| g.view_box.clone())
          fill="none"
          aria-hidden="true"
          node_ref=space_svg
        >
          <path d=move || space_geo.with(|g| g.space.clone())></path>
        </svg>
      </div>
    </div>
  }
}
