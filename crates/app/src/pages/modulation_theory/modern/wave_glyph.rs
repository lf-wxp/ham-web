//! 装饰性 SVG 波形：AM（包络 + 载波）、FM（疏密变化）、PM（相位错开）。
//!
//! 取点公式与设计板 `S9.mdtWave` 一致，只表达「载波参数怎么变」，不是实测波形；
//! 读屏跳过（`aria-hidden`），语义由旁边的方式名与说明承担。所有实例（含页头载波监看）
//! 按 SVG 自身盒子的宽高比重绘（高度由 CSS 决定，几何在
//! `ham_web_core::page_head_svg::fit_svg_geometry`）。

use ham_web_core::modulation_theory::wave::{AM, AM_LOWER, AM_UPPER, FM, PM, PM_BASE};
use leptos::prelude::*;

use super::WaveKind;
use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn WaveGlyph(kind: WaveKind) -> impl IntoView {
  let markup = match kind {
    WaveKind::Am => format!(
      concat!(
        r#"<polyline class="md-mdt-wave-env" points="{}"></polyline>"#,
        r#"<polyline class="md-mdt-wave-env" points="{}"></polyline>"#,
        r#"<polyline class="md-mdt-wave-line" points="{}"></polyline>"#,
      ),
      AM_UPPER.as_str(),
      AM_LOWER.as_str(),
      AM.as_str(),
    ),
    WaveKind::Fm => format!(
      r#"<polyline class="md-mdt-wave-line" points="{}"></polyline>"#,
      FM.as_str(),
    ),
    WaveKind::Pm => format!(
      concat!(
        r#"<polyline class="md-mdt-wave-base" points="{}"></polyline>"#,
        r#"<polyline class="md-mdt-wave-line" points="{}"></polyline>"#,
      ),
      PM_BASE.as_str(),
      PM.as_str(),
    ),
  };
  view! {
    <ResponsiveGlyph
      class="md-mdt-wave"
      base_width=132.0
      base_height=40.0
      markup=markup
    />
  }
}
