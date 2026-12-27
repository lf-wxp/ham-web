//! 03 低架天线左栏架高卡：`HEIGHT / WAVELENGTH` 眉标 + `1/10–1/4 λ` 大号读数 +
//! 宽扁架高剖面（360 × 104，固定比例示意）+ 读图注。
//!
//! 架高区间截自概念原文「架高约 1/10–1/4 波长」；剖面只表达低架关系，不标具体米数，
//! 不按比例。

use leptos::prelude::*;

use super::labels::height_range_parts;
use crate::i18n::t;

const HEIGHT_MARKUP: &str = concat!(
  r#"<path class="md-nvis-ground" d="M12 84h336"></path>"#,
  r#"<path class="md-nvis-hatch" d="M28 84l-8 8M60 84l-8 8M92 84l-8 8M124 84l-8 8M156 84l-8 8M188 84l-8 8M220 84l-8 8M252 84l-8 8M284 84l-8 8M316 84l-8 8M348 84l-8 8"></path>"#,
  r#"<path class="md-nvis-mast" d="M180 84V56"></path>"#,
  r#"<path class="md-nvis-wire" d="M156 56h48"></path>"#,
  r#"<path class="md-nvis-feed" d="M180 56v10"></path>"#,
  r#"<path class="md-nvis-height" d="M214 56v28"></path>"#,
  r#"<path class="md-nvis-height-tick" d="M208 56h12M208 84h12"></path>"#,
  r#"<path class="md-nvis-height-guide" d="M186 56h28"></path>"#,
);

#[component]
pub(super) fn NvisLowFigure() -> impl IntoView {
  let (low, high) = height_range_parts();

  view! {
    <div class="md-nvis-low-figure">
      <span class="md-nvis-low-kicker md-mono">
        {move || t("knowledge.nvis-low-kicker")}
      </span>
      <div class="md-nvis-low-read">
        <span>{low}</span>
        <b>"–"</b>
        <span>{high}</span>
        <i class="md-mono">"λ"</i>
      </div>
      <svg
        class="md-nvis-height-svg"
        viewBox="0 0 360 104"
        fill="none"
        aria-hidden="true"
        focusable="false"
        inner_html=HEIGHT_MARKUP
      ></svg>
      <p class="md-nvis-figure-note">{move || t("knowledge.nvis-low-note")}</p>
    </div>
  }
}
