//! 双音 / 变频波形示意：FSK（上下两个不同频率）与 MSK / GFSK（一条连续变频）。
//!
//! 点串取自 `ham_web_core::digital_comms::glyph`，只表达
//! 「用频率变化承载符号」，不是实测波形；对读屏隐藏（`aria-hidden`）。
//! 按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use ham_web_core::digital_comms::glyph::{FSK_HIGH, FSK_LOW, MSK_LEFT, MSK_RIGHT};
use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

/// 两种双音 / 变频波形。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum WaveKind {
  Fsk,
  Msk,
}

#[component]
pub(super) fn WaveGlyph(kind: WaveKind) -> impl IntoView {
  let markup = match kind {
    WaveKind::Fsk => format!(
      concat!(
        r#"<path class="md-dcm-axis" d="M8 40h56"></path>"#,
        r#"<polyline class="md-dcm-wave-line" points="{}"></polyline>"#,
        r#"<polyline class="md-dcm-wave-line" points="{}"></polyline>"#,
      ),
      FSK_HIGH.as_str(),
      FSK_LOW.as_str(),
    ),
    WaveKind::Msk => format!(
      concat!(
        r#"<path class="md-dcm-axis" d="M8 40h56"></path>"#,
        r#"<path class="md-dcm-axis" d="M8 24h56"></path>"#,
        r#"<polyline class="md-dcm-wave-line" points="{}"></polyline>"#,
        r#"<polyline class="md-dcm-wave-line" points="{}"></polyline>"#,
      ),
      MSK_LEFT.as_str(),
      MSK_RIGHT.as_str(),
    ),
  };
  view! {
    <ResponsiveGlyph
      class="md-dcm-wave"
      base_width=72.0
      base_height=48.0
      markup=markup
    />
  }
}
