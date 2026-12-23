//! 地月地链路示意：340×152 的 A → 月球 → B 往返几何。
//!
//! 只表达「信号打到月球再回来」与平均单程 / 往返损耗 / Q65 三个静态量；
//! 不表示频率、距离、仰角、损耗或链路预算。装饰图形 `aria-hidden`。
//! 按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg::fit_svg_geometry`），
//! 圆盘与文字保持原尺寸与比例；CSS 负责描边与 `vector-effect: non-scaling-stroke`。

use ham_web_core::eme::EME_LINK_READS;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ResponsiveGlyph;

fn link_markup() -> String {
  let single = t("knowledge.eme-link-single");
  let loss = t("knowledge.eme-link-loss");
  let dist = EME_LINK_READS[0];
  let round_trip = EME_LINK_READS[1];
  let mode = EME_LINK_READS[2];
  format!(
    concat!(
      r#"<path class="md-eme-link-ground" d="M6 128h328"></path>"#,
      r#"<path class="md-eme-link-mast" d="M30 128v-9 M310 128v-9"></path>"#,
      r#"<path class="md-eme-link-beam" d="M34 122 149 56"></path>"#,
      r#"<path class="md-eme-link-beam" d="M306 122 191 56"></path>"#,
      r#"<path class="md-eme-link-beam md-eme-link-beam--back" d="M157 66 42 128"></path>"#,
      r#"<path class="md-eme-link-beam md-eme-link-beam--back" d="M183 66 298 128"></path>"#,
      r#"<circle class="md-eme-link-moon" cx="170" cy="44" r="22"></circle>"#,
      r#"<path class="md-eme-link-crater" d="M162 36a4 4 0 1 0 0 8a4 4 0 1 0 0-8"></path>"#,
      r#"<path class="md-eme-link-crater" d="M177 50a3 3 0 1 0 0 6a3 3 0 1 0 0-6"></path>"#,
      r#"<path class="md-eme-link-term" d="M170 22a22 22 0 0 1 0 44"></path>"#,
      r#"<circle class="md-eme-link-dot" cx="34" cy="122" r="2.4"></circle>"#,
      r#"<circle class="md-eme-link-dot" cx="306" cy="122" r="2.4"></circle>"#,
      r#"<text class="md-eme-link-t" x="170" y="14" text-anchor="middle">{} km</text>"#,
      r#"<text class="md-eme-link-t md-eme-link-t--sub" x="170" y="82" text-anchor="middle">{}</text>"#,
      r#"<text class="md-eme-link-t md-eme-link-t--accent" x="170" y="98" text-anchor="middle">{}</text>"#,
      r#"<text class="md-eme-link-t md-eme-link-t--sub" x="170" y="112" text-anchor="middle">{}</text>"#,
      r#"<text class="md-eme-link-t" x="30" y="144" text-anchor="middle">A</text>"#,
      r#"<text class="md-eme-link-t" x="310" y="144" text-anchor="middle">B</text>"#,
      r#"<text class="md-eme-link-t md-eme-link-t--moon" x="170" y="48" text-anchor="middle">{}</text>"#,
    ),
    dist, single, round_trip, loss, mode
  )
}

#[component]
pub(super) fn EmeLinkSvg() -> impl IntoView {
  view! {
    {move || {
      view! {
        <ResponsiveGlyph
          class="md-eme-link-svg"
          base_width=340.0
          base_height=152.0
          markup=link_markup()
        />
      }
    }}
  }
}
