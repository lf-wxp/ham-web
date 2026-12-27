//! 02 大圆图：360×320 Γ 平面几何，按 SVG 自身盒子的宽高比重绘。
//!
//! 外圈 r=132、水平实轴、r=.5 / 1 / 2 / 5 等电阻圆、x=±.5 / ±1 / ±2 等电抗弧与 3 圈
//! 等驻波圆（只分内外，不标 SWR 数值）；01–04 标记与右侧四条概念对应。只画几何关系，
//! 不标测量阻抗或驻波读数。中文由 HTML 读法 chip 与说明承载，图内只用 `+jX` / `-jX` /
//! `Γ` / `50 Ω · 1:1`。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;
use crate::ui::TextValue;

const CHART_MARKUP: &str = concat!(
  r#"<g class="md-anz-chart-frame" aria-hidden="true">"#,
  r#"<circle cx="180" cy="160" r="132"></circle>"#,
  r#"<line x1="40" y1="160" x2="320" y2="160"></line></g>"#,
  r#"<g class="md-anz-chart-grid" aria-hidden="true">"#,
  r#"<circle cx="224" cy="160" r="88"></circle>"#,
  r#"<circle cx="246" cy="160" r="66"></circle>"#,
  r#"<circle cx="268" cy="160" r="44"></circle>"#,
  r#"<circle cx="290" cy="160" r="22"></circle>"#,
  r#"<path d="M312 160A132 132 0 0 1 180 28"></path>"#,
  r#"<path d="M312 160A66 66 0 0 1 246 94"></path>"#,
  r#"<path d="M312 160A264 264 0 0 1 187.8 128.9"></path>"#,
  r#"<path d="M312 160A132 132 0 0 0 180 292"></path>"#,
  r#"<path d="M312 160A66 66 0 0 0 246 226"></path>"#,
  r#"<path d="M312 160A264 264 0 0 0 187.8 191.1"></path></g>"#,
  r#"<g class="md-anz-chart-swr" aria-hidden="true">"#,
  r#"<circle cx="180" cy="160" r="66"></circle>"#,
  r#"<circle cx="180" cy="160" r="44"></circle>"#,
  r#"<circle cx="180" cy="160" r="26"></circle></g>"#,
  r#"<g class="md-anz-chart-marks" aria-hidden="true">"#,
  r#"<path class="md-anz-chart-leader" d="M72 60L94 82"></path>"#,
  r#"<path class="md-anz-chart-leader" d="M282 48L273 67"></path>"#,
  r#"<g transform="translate(66 52)"><circle r="8"></circle>"#,
  r#"<text class="md-anz-mark-text" text-anchor="middle" dominant-baseline="central">01</text></g>"#,
  r#"<g transform="translate(180 160)"><circle r="8"></circle>"#,
  r#"<text class="md-anz-mark-text" text-anchor="middle" dominant-baseline="central">02</text></g>"#,
  r#"<g transform="translate(226.7 113.3)"><circle r="8"></circle>"#,
  r#"<text class="md-anz-mark-text" text-anchor="middle" dominant-baseline="central">03</text></g>"#,
  r#"<g transform="translate(286 40)"><circle r="8"></circle>"#,
  r#"<text class="md-anz-mark-text" text-anchor="middle" dominant-baseline="central">04</text></g></g>"#,
  r#"<text class="md-anz-chart-cap" x="180" y="16" text-anchor="middle">+jX</text>"#,
  r#"<text class="md-anz-chart-cap" x="180" y="312" text-anchor="middle">-jX</text>"#,
  r#"<text class="md-anz-chart-cap" x="36" y="152">Γ</text>"#,
  r#"<text class="md-anz-chart-center" x="180" y="196" text-anchor="middle">50 Ω · 1:1</text>"#,
);

#[component]
pub(super) fn AnzChartSvg() -> impl IntoView {
  view! {
    <ResponsiveGlyph
      class="md-anz-chart-svg"
      base_width=360.0
      base_height=320.0
      markup=CHART_MARKUP.to_owned()
      aria_label=TextValue::i18n("knowledge.anz-chart-aria")
    />
  }
}
