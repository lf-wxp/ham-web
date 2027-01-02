//! 台站剖面 SVG：360 × 300 原稿铺满剖面区并按盒子宽高比重绘。
//!
//! 几何在 `ham_web_core::page_head_svg::fit_svg_geometry`：`viewBox` 高度保持设计高度
//! （300），宽度按 SVG 自身盒子的宽高比换算；内部标记按 x 系数展开，圆环半径、字号与
//! 描边保持原尺寸（`use_svg_size` 观察宽高，宽高任一变化或原地切语言都重算）。
//! 左侧频差尺、右侧桅杆天线 / 覆盖环 / 机柜与地面山体都在同一套坐标里随宽度展开；
//! 外层容器才是 `role="img"`，SVG 本身 `aria-hidden`。不按真实比例、不画接线，也不补频点。

use ham_web_core::page_head_svg::fit_svg_geometry;
use ham_web_core::repeater_build::REPEATER_PLATE_ISOLATION;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_size;

/// 台站剖面原稿 viewBox 宽高（与设计板 `pg_repeater_build` 一致）。
const BASE_WIDTH: f64 = 360.0;
const BASE_HEIGHT: f64 = 300.0;

/// 文本节点转义：`&` / `<` / `>` 不能原样进 SVG 标记。
fn esc(text: &str) -> String {
  text
    .replace('&', "&amp;")
    .replace('<', "&lt;")
    .replace('>', "&gt;")
}

/// 原稿尺寸下的台站剖面标记（文字随界面语言；重绘只按 x 系数展开，字号 / 半径不变）。
fn base_markup() -> String {
  let hatch = (0..30)
    .map(|i| format!("M{} 272 l-5 8", i * 12))
    .collect::<Vec<_>>()
    .join("");
  format!(
    concat!(
      r#"<g class="md-rpb-svg-ground" aria-hidden="true"><path d="M0 272H360"></path><path d="{hatch}"></path><path class="md-rpb-svg-hill" d="M0 272C40 272 64 258 92 244C122 228 150 220 184 220H316C336 220 350 230 360 240V272Z"></path></g>"#,
      r#"<g class="md-rpb-svg-cover" aria-hidden="true"><circle cx="240" cy="64" r="26"></circle><circle cx="240" cy="64" r="42"></circle><circle cx="240" cy="64" r="58"></circle></g>"#,
      r#"<g class="md-rpb-svg-antenna" aria-hidden="true"><path d="M240 204V78"></path><path d="M240 78V46"></path><path d="M228 62H252"></path><path d="M232 54H248"></path><path d="M236 46H244"></path></g>"#,
      r#"<g class="md-rpb-svg-cab" aria-hidden="true"><rect x="150" y="194" width="180" height="74" rx="4"></rect><rect x="162" y="202" width="156" height="36" rx="2"></rect><rect x="162" y="244" width="156" height="20" rx="2"></rect><path d="M240 194V202"></path></g>"#,
      r#"<g class="md-rpb-svg-freq" aria-hidden="true"><rect x="12" y="16" width="138" height="96" rx="4"></rect><path d="M26 72H136"></path><path d="M46 65V79M116 65V79"></path><path d="M50 72H112"></path><path d="M50 72l6-4M50 72l6 4"></path><path d="M112 72l-6-4M112 72l-6 4"></path></g>"#,
      r#"<g class="md-rpb-svg-labels"><text x="24" y="36" class="md-rpb-fig-label">{offset}</text><text x="81" y="60" class="md-rpb-fig-mono" text-anchor="middle">{offset_example}</text><text x="46" y="96" class="md-rpb-fig-label" text-anchor="middle">{input}</text><text x="116" y="96" class="md-rpb-fig-label" text-anchor="middle">{output}</text><text x="58" y="252" class="md-rpb-fig-label" text-anchor="middle">{high}</text><text x="286" y="52" class="md-rpb-fig-label">{antenna}</text><text x="354" y="84" class="md-rpb-fig-label" text-anchor="end">{cover}</text><text x="186" y="225" class="md-rpb-fig-label" text-anchor="middle">{send}</text><text x="294" y="225" class="md-rpb-fig-label" text-anchor="middle">{receive}</text><text x="240" y="219" class="md-rpb-fig-label" text-anchor="middle">{duplex}</text><text x="240" y="233" class="md-rpb-fig-mono" text-anchor="middle">{isolation}</text><text x="186" y="258" class="md-rpb-fig-label" text-anchor="middle">{power}</text><text x="266" y="258" class="md-rpb-fig-mono" text-anchor="middle">{ups}</text></g>"#,
    ),
    hatch = hatch,
    offset = esc(&t("radio.offset")),
    offset_example = esc(&t("knowledge.rpb-fig-offset-example")),
    input = esc(&t("knowledge.mdt-role-input")),
    output = esc(&t("knowledge.mdt-role-output")),
    high = esc(&t("knowledge.rpb-word-high")),
    antenna = esc(&t("log.antenna")),
    cover = esc(&t("knowledge.gnu-cover")),
    send = esc(&t("knowledge.rpt-viz-send")),
    receive = esc(&t("knowledge.rpb-fig-receive")),
    duplex = esc(&t("knowledge.flt-short-duplex")),
    isolation = esc(REPEATER_PLATE_ISOLATION),
    power = esc(&t("knowledge.pw-node-source")),
    ups = esc(&t("knowledge.rpb-word-ups")),
  )
}

#[component]
pub(super) fn StationFigureSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let fit = Memo::new(move |_| {
    let base = base_markup();
    fit_svg_geometry(BASE_WIDTH, BASE_HEIGHT, width.get(), height.get(), &base)
  });

  view! {
    <svg
      class="md-rpb-figure-svg"
      node_ref=glyph
      viewBox=move || fit.with(|geo| geo.view_box.clone())
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=move || fit.with(|geo| geo.markup.clone())
    ></svg>
  }
}
