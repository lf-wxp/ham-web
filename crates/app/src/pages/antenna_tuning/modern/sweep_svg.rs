//! 页头扫频示意 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 228px）。
//!
//! 几何在 `ham_web_core::page_head_svg::at_scope_geometry`：坐标轴、阈值线、曲线与箭头随宽度展开，
//! 谐振点圆点与字号保持原单位；图内文字随界面语言（`SWR`、`2.0`、`1.5` 是固定符号）。

use ham_web_core::page_head_svg::{AtScopeLabels, at_scope_geometry};
use leptos::prelude::*;
use leptos::svg;

use super::labels::{sweep_high_text, sweep_low_text};
use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AtSweepSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| {
    let frequency = t("contest.freq");
    let target = t("knowledge.at-sweep-target");
    let resonance = t("knowledge.at-sweep-resonance");
    let low = sweep_low_text();
    let high = sweep_high_text();
    at_scope_geometry(
      width.get(),
      &AtScopeLabels {
        frequency: &frequency,
        target: &target,
        resonance: &resonance,
        low: &low,
        high: &high,
      },
    )
  });

  view! {
    <svg
      class="md-at-sweep-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
