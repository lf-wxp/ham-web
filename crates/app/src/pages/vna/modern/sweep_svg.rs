//! 01 扫频屏 SVG：440×250，横轴 `f`、纵轴 `dB`，蓝线 S11 在中心下凹到最低点（金色 `MIN` 环），
//! 绿线 S21 在中段形成通带、两侧下垂。
//!
//! 只画两条曲线的形态与最低点 / 通带的位置，不标频率、插损、阻抗或回波损耗读数；
//! 中文由 HTML 图例与读图注承载，图内文字只用 `dB` / `f` / `MIN` / `S11` / `S21`。
//! 按 SVG 自身宽度重绘（`ham_web_core::page_head_svg::vna_screen_geometry`）：宽度超过 528px
//! 后显示高度封顶 300px，`viewBox` 宽度随宽度增长并按 x 展开网格、曲线与标签位置，字号 /
//! 描边 / MIN 环保持原尺寸。路径取值沿用设计板 `pg_vna.js` 的 `S9.vnaSweep`。

use ham_web_core::page_head_svg::vna_screen_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

const SWEEP_MARKUP: &str = concat!(
  r#"<g class="md-vna-screen-grid" aria-hidden="true">"#,
  r#"<path d="M44 24H420M44 62H420M44 100H420M44 138H420M44 176H420M44 214H420"></path>"#,
  r#"<path d="M44 24V214M106 24V214M168 24V214M230 24V214M292 24V214M354 24V214M416 24V214"></path></g>"#,
  r#"<path class="md-vna-screen-axis" d="M44 24V214H420" aria-hidden="true"></path>"#,
  r#"<path class="md-vna-screen-s11" d="M44 88C110 96 170 190 230 196C290 190 350 96 416 88" aria-hidden="true"></path>"#,
  r#"<path class="md-vna-screen-s21" d="M44 204C90 202 112 100 156 96H292C336 100 358 202 416 204" aria-hidden="true"></path>"#,
  r#"<path class="md-vna-screen-min" d="M230 196V214" aria-hidden="true"></path>"#,
  r#"<circle class="md-vna-screen-min-ring" cx="230" cy="196" r="7" aria-hidden="true"></circle>"#,
  r#"<text class="md-vna-screen-lab" x="36" y="20" text-anchor="end">dB</text>"#,
  r#"<text class="md-vna-screen-lab" x="416" y="232" text-anchor="end">f</text>"#,
  r#"<text class="md-vna-screen-lab md-vna-screen-lab--s11" x="56" y="80">S11</text>"#,
  r#"<text class="md-vna-screen-lab md-vna-screen-lab--s21" x="330" y="88">S21</text>"#,
  r#"<text class="md-vna-screen-lab" x="230" y="236" text-anchor="middle">MIN</text>"#,
);

#[component]
pub(super) fn VnaSweepSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| vna_screen_geometry(width.get(), SWEEP_MARKUP));

  view! {
    <svg
      class="md-vna-screen-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      role="img"
      aria-label=move || t("knowledge.vna-screen-aria")
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
