//! 星座示意：BPSK / QPSK / 8PSK / 16QAM 的 72×48 小图。
//!
//! 点坐标与半径来自 `ham_web_core::digital_comms::glyph`（设计板原值），
//! 只表示点的数量与排布，不是实测图；页头监看与调制方式行共用同一组件，
//! 装饰图形对读屏隐藏（`aria-hidden`）。所有实例按 SVG 自身盒子的宽高比重绘
//! （几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use ham_web_core::digital_comms::glyph::Constellation;
use ham_web_core::page_head_svg::dcm_monitor_geometry;
use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn ConstellationGlyph(kind: Constellation) -> impl IntoView {
  let base = dcm_monitor_geometry(kind, 0.0);
  let (_, radius) = kind.spec();
  let mut markup = format!(r#"<path class="md-dcm-axis" d="{}"></path>"#, base.axis);
  for (x, y) in base.dots {
    markup.push_str(&format!(
      r#"<circle class="md-dcm-dot" cx="{x}" cy="{y}" r="{radius}"></circle>"#
    ));
  }
  view! {
    <ResponsiveGlyph
      class="md-dcm-const"
      base_width=72.0
      base_height=48.0
      markup=markup
    />
  }
}
