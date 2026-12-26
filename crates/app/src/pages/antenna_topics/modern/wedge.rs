//! 03 楔形示意：12 根振子按 τ / σ 排在两条楔形边上，按 SVG 自身宽度横向重绘
//! （显示高度封顶 270px）。几何在 `ham_web_core::page_head_svg::atp_wedge_geometry`。
//! 图例与图注放在 `role="img"` 外层，读屏可分别读出。

use ham_web_core::page_head_svg::atp_wedge_geometry;
use leptos::prelude::*;
use leptos::svg;

use super::labels::wedge_meta_text;
use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AtpWedge() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| atp_wedge_geometry(width.get()));

  view! {
    <div class="md-atp-wedge">
      <div class="md-atp-wedge-head">
        <span>{move || t("knowledge.atp-wedge-title")}</span>
        <span class="md-mono">{move || wedge_meta_text()}</span>
      </div>
      <div role="img" aria-label=move || t("knowledge.atp-wedge-aria")>
        <svg
          class="md-atp-wedge-svg"
          node_ref=glyph
          viewBox=move || geo.with(|g| g.view_box.clone())
          fill="none"
          aria-hidden="true"
          inner_html=move || geo.with(|g| g.markup.clone())
        ></svg>
      </div>
      <div class="md-atp-wedge-legend">
        <span>
          <i class="md-atp-lg-line" aria-hidden="true"></i>
          {move || t("knowledge.atp-wedge-legend-line")}
        </span>
        <span>
          <i class="md-atp-lg-active" aria-hidden="true"></i>
          {move || t("knowledge.atp-wedge-legend-active")}
        </span>
        <span>
          <i class="md-atp-lg-feed" aria-hidden="true"></i>
          {move || t("knowledge.atp-wedge-legend-feed")}
        </span>
      </div>
      <p class="md-atp-rig-note">{move || t("knowledge.atp-wedge-note")}</p>
    </div>
  }
}
