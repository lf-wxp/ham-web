//! 02 谐振曲线：按 SVG 自身宽度横向重绘（显示高度封顶 150px）。
//!
//! 几何在 `ham_web_core::page_head_svg::atp_trap_geometry`；曲线只画
//! 「低感 / 高阻 / 高容」三段走势，不是元件实测。图注在 `role="img"` 外层。

use ham_web_core::page_head_svg::atp_trap_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AtpTrapCurve() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| atp_trap_geometry(width.get()));

  view! {
    <div class="md-atp-trapfig">
      <div class="md-atp-rig-head">
        <span>{move || t("knowledge.atp-trap-title")}</span>
        <span class="md-mono">{move || t("knowledge.atp-trap-formula")}</span>
      </div>
      <div role="img" aria-label=move || t("knowledge.atp-trap-aria")>
        <svg
          class="md-atp-trap-svg"
          node_ref=glyph
          viewBox=move || geo.with(|g| g.view_box.clone())
          fill="none"
          aria-hidden="true"
          inner_html=move || geo.with(|g| g.markup.clone())
        ></svg>
      </div>
      <p class="md-atp-rig-note">{move || t("knowledge.atp-trap-note")}</p>
    </div>
  }
}
