//! 监看迹线（装饰）：FSK 双音方波与 PSK 相移正弦只表示形态，不表示实测频谱。
//!
//! 读屏跳过（`aria-hidden`）；语义由左侧通道名与右侧读数承担。
//! 页头右栏铺满整宽时按 SVG 自身宽度横向重绘（高度锁 26px，几何在
//! `ham_web_core::page_head_svg::rtty_monitor_geometry`）；相移中线随 `viewBox` 移到中点。

use ham_web_core::page_head_svg::{RttyMonitorKind, rtty_monitor_geometry};
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

/// 两条通道的迹线形态。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum TraceKind {
  /// RTTY：两个音高之间切换的方波。
  Fsk,
  /// PSK31：相位翻转的正弦。
  Bpsk,
}

#[component]
pub(super) fn MonitorTrace(kind: TraceKind) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let core_kind = match kind {
    TraceKind::Fsk => RttyMonitorKind::Fsk,
    TraceKind::Bpsk => RttyMonitorKind::Bpsk,
  };
  let geo = Memo::new(move |_| rtty_monitor_geometry(width.get(), core_kind));
  match kind {
    TraceKind::Fsk => view! {
      <svg
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path
          d=move || geo.with(|g| g.guide.clone())
          stroke="currentColor"
          stroke-opacity=".18"
          stroke-dasharray="2 3"
        ></path>
        <path
          d=move || geo.with(|g| g.wave.clone())
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        ></path>
      </svg>
    }
    .into_any(),
    TraceKind::Bpsk => view! {
      <svg
        viewBox=move || geo.with(|g| g.view_box.clone())
        fill="none"
        aria-hidden="true"
        node_ref=glyph
      >
        <path
          d=move || geo.with(|g| g.guide.clone())
          stroke="currentColor"
          stroke-opacity=".18"
          stroke-dasharray="2 3"
        ></path>
        <path
          d=move || geo.with(|g| g.wave.clone())
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        ></path>
        <path
          d=move || geo.with(|g| g.marker.clone())
          stroke="currentColor"
          stroke-opacity=".35"
          stroke-dasharray="2 3"
        ></path>
      </svg>
    }
    .into_any(),
  }
}
