//! 03 扫频示意 SVG：360×220 的 SWR–f 曲线，按 SVG 自身盒子的宽高比重绘。
//!
//! 横轴频率、纵轴驻波比；曲线最低点为谐振点，2:1 虚线以下的一段（绿色带）为可用带宽。
//! 图内文字只用 `SWR` / `f` / `2:1`；不标频率读数、驻波读数或 1.5 线。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;
use crate::ui::TextValue;

const SWEEP_MARKUP: &str = concat!(
  r#"<g class="md-anz-sweep-grid" aria-hidden="true">"#,
  r#"<path d="M36 78H336M36 158H336M96 40V188M156 40V188M216 40V188M276 40V188"></path></g>"#,
  r#"<rect class="md-anz-sweep-band" x="148" y="40" width="66" height="148" aria-hidden="true"></rect>"#,
  r#"<path class="md-anz-sweep-axis" d="M36 40V188H336" aria-hidden="true"></path>"#,
  r#"<path class="md-anz-sweep-th" d="M36 118H336" aria-hidden="true"></path>"#,
  r#"<path class="md-anz-sweep-curve" d="M40 66C96 78 142 118 180 176C218 118 264 78 320 66" aria-hidden="true"></path>"#,
  r#"<circle class="md-anz-sweep-dot" cx="180" cy="176" r="3.6" aria-hidden="true"></circle>"#,
  r#"<circle class="md-anz-sweep-ring" cx="180" cy="176" r="8" aria-hidden="true"></circle>"#,
  r#"<text class="md-anz-sweep-lab" x="36" y="30">SWR</text>"#,
  r#"<text class="md-anz-sweep-lab" x="336" y="206" text-anchor="end">f</text>"#,
  r#"<text class="md-anz-sweep-th-lab" x="330" y="112" text-anchor="end">2:1</text>"#,
);

#[component]
pub(super) fn AnzSweepSvg() -> impl IntoView {
  view! {
    <ResponsiveGlyph
      class="md-anz-sweep-svg"
      base_width=360.0
      base_height=220.0
      markup=SWEEP_MARKUP.to_owned()
      aria_label=TextValue::i18n("knowledge.anz-sweep-aria")
    />
  }
}
