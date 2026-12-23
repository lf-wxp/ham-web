//! G3RUH 的直接 FSK 流程屏：DATA → 直接 FSK → 电台 9600 接口 + 32px 方波。
//!
//! 方波只示意「数据直接进 9600 接口、不经音频 AFSK」的形态，不是实测波形；
//! 整块装饰 `aria-hidden`，流程标签文本仍可见。方波按 SVG 自身宽高比重绘（几何在
//! `ham_web_core::page_head_svg::packet_direct_geometry`），不再横向拉伸。

use ham_web_core::packet::{PACKET_MODEMS, PKT_G3RUH_RADIO_LABEL};
use ham_web_core::page_head_svg::packet_direct_geometry;
use leptos::prelude::*;
use leptos::svg;

use super::translated;
use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn G3ruhScope() -> impl IntoView {
  // 「直接 FSK」同时是 G3RUH 的角色词与流程中段，共用同一条派生词。
  let direct = translated(PACKET_MODEMS[1].role);
  let radio = translated(PKT_G3RUH_RADIO_LABEL);
  let wave = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(wave);
  let geo = Memo::new(move |_| packet_direct_geometry(width.get(), height.get()));

  view! {
    <div class="md-pkt-direct" aria-hidden="true">
      <div class="md-pkt-direct-flow">
        <span class="md-pkt-direct-box md-mono">"DATA"</span>
        <i class="md-pkt-direct-arrow"></i>
        <span class="md-pkt-direct-box">{direct}</span>
        <i class="md-pkt-direct-arrow"></i>
        <span class="md-pkt-direct-box">{radio}</span>
      </div>
      <svg
        class="md-pkt-direct-wave"
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=wave
      >
        <path d=move || geo.with(|g| g.wave.clone())></path>
      </svg>
    </div>
  }
}
