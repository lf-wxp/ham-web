//! 交汇几何示意 SVG：测向站点（A / B / C…）与指向交点的方位线、交点、放大的 95%
//! 误差椭圆与长轴线、格栅底与指北针。
//!
//! 几何来自 `ham_web_core::df_plot::df_plot_for_width`：SVG 盒宽高比由 `use_svg_size`
//! 观察，`viewBox` 高度恒为 220、宽度按盒子比例换算后重算绘图区，测向点 / 交点 / 椭圆
//! 在横向展开的画布里保持同一比例尺（方位角不变形），圆点半径与文字字号保持原单位；
//! CSS 固定紧凑高度（桌面 300、`<720` 200），宽度铺满父容器，不做等比拉伸。

use ham_web_core::df_fix::{DfBearing, DfFix};
use ham_web_core::df_plot::{DF_PLOT_H, DF_PLOT_W, DfPlot, df_plot_for_width};
use leptos::prelude::*;
use leptos::svg;

use super::labels::plot_aria_text;
use crate::i18n::t;
use crate::kit_modern::use_svg_size;

fn fmt(value: f64) -> String {
  format!("{value:.1}")
}

fn escape_xml(text: &str) -> String {
  text
    .replace('&', "&amp;")
    .replace('<', "&lt;")
    .replace('>', "&gt;")
}

/// 画布格栅：竖线每 80 单位一条，横线固定在 50 / 110 / 170。
fn grid_path(width: f64) -> String {
  let mut d = String::new();
  let mut x = 40.0;
  while x < width - 10.0 {
    d.push_str(&format!("M{} 0V{}", fmt(x), fmt(DF_PLOT_H)));
    x += 80.0;
  }
  for y in [50.0, 110.0, 170.0] {
    d.push_str(&format!("M0 {}H{}", fmt(y), fmt(width)));
  }
  d
}

/// 生成 SVG 内部标记（由 `inner_html` 绑定；随盒子尺寸与语言重算）。
fn plot_markup(plot: &DfPlot, fix_label: &str) -> String {
  let width = plot.width;
  let mut out = String::with_capacity(2048);
  out.push_str(
    "<defs><marker id=\"md-ardf-arrow\" viewBox=\"0 0 8 8\" refX=\"6\" refY=\"4\" \
     markerWidth=\"5\" markerHeight=\"5\" orient=\"auto\">\
     <path d=\"M0 1 7 4 0 7z\" fill=\"currentColor\"/></marker></defs>",
  );
  out.push_str(&format!(
    "<rect class=\"md-ardf-plot-bg\" x=\"0\" y=\"0\" width=\"{}\" height=\"{}\"/>",
    fmt(width),
    fmt(DF_PLOT_H)
  ));
  out.push_str(&format!(
    "<path class=\"md-ardf-plot-grid\" d=\"{}\"/>",
    grid_path(width)
  ));
  for station in &plot.stations {
    out.push_str(&format!(
      "<line class=\"md-ardf-plot-bearing\" x1=\"{}\" y1=\"{}\" x2=\"{}\" y2=\"{}\" \
       marker-end=\"url(#md-ardf-arrow)\"/>",
      fmt(station.x),
      fmt(station.y),
      fmt(station.tip_x),
      fmt(station.tip_y)
    ));
    out.push_str(&format!(
      "<circle class=\"md-ardf-plot-station\" cx=\"{}\" cy=\"{}\" r=\"3.2\"/>",
      fmt(station.x),
      fmt(station.y)
    ));
    let label_x = if station.x > width - 60.0 {
      (station.x - 14.0).clamp(8.0, width - 16.0)
    } else {
      (station.x + 8.0).clamp(8.0, width - 16.0)
    };
    let label_y = if station.y < 40.0 {
      (station.y + 14.0).clamp(12.0, DF_PLOT_H - 10.0)
    } else {
      (station.y - 6.0).clamp(12.0, DF_PLOT_H - 10.0)
    };
    out.push_str(&format!(
      "<text class=\"md-ardf-plot-label\" x=\"{}\" y=\"{}\">{}</text>",
      fmt(label_x),
      fmt(label_y),
      escape_xml(&station.label.to_string())
    ));
  }
  let ellipse = plot.ellipse;
  out.push_str(&format!(
    "<ellipse class=\"md-ardf-plot-ellipse\" cx=\"{}\" cy=\"{}\" rx=\"{}\" ry=\"{}\" \
     transform=\"rotate({} {} {})\"/>",
    fmt(ellipse.cx),
    fmt(ellipse.cy),
    fmt(ellipse.rx),
    fmt(ellipse.ry),
    fmt(ellipse.rotation_deg),
    fmt(ellipse.cx),
    fmt(ellipse.cy)
  ));
  out.push_str(&format!(
    "<line class=\"md-ardf-plot-axis\" x1=\"{}\" y1=\"{}\" x2=\"{}\" y2=\"{}\"/>",
    fmt(ellipse.axis_start.x),
    fmt(ellipse.axis_start.y),
    fmt(ellipse.axis_end.x),
    fmt(ellipse.axis_end.y)
  ));
  out.push_str(&format!(
    "<circle class=\"md-ardf-plot-fix\" cx=\"{}\" cy=\"{}\" r=\"3.6\"/>",
    fmt(plot.fix.x),
    fmt(plot.fix.y)
  ));
  out.push_str(&format!(
    "<text class=\"md-ardf-plot-fix-label\" x=\"{}\" y=\"{}\" text-anchor=\"middle\">{}</text>",
    fmt(plot.fix.x),
    fmt(plot.fix.y + 30.0),
    escape_xml(fix_label)
  ));
  let north_x = width - 32.0;
  out.push_str(&format!(
    "<g class=\"md-ardf-plot-north\" aria-hidden=\"true\">\
     <path d=\"M{} 40V18m-5 7 5-7 5 7\"/>\
     <text x=\"{}\" y=\"52\" text-anchor=\"middle\">N</text></g>",
    fmt(north_x),
    fmt(north_x)
  ));
  out
}

/// 有解时的交汇结果与参与解算的方位线；无解时 `None`（`Show` 在此时不挂载本组件）。
pub(super) type FixPlot = (DfFix, Vec<DfBearing>);

#[component]
pub(super) fn ArdfPlotSvg(data: Memo<Option<FixPlot>>) -> impl IntoView {
  let node = NodeRef::<svg::Svg>::new();
  let (box_width, box_height) = use_svg_size(node);
  let plot = Memo::new(move |_| {
    let width = box_width.get();
    let height = box_height.get();
    let view_width = if width > 0.0 && height > 0.0 {
      DF_PLOT_H * (width / height)
    } else {
      DF_PLOT_W
    };
    data
      .get()
      .map(|(fix, bearings)| df_plot_for_width(&bearings, &fix, view_width))
  });
  view! {
    <svg
      node_ref=node
      class="md-ardf-plot-svg"
      viewBox=move || match plot.get() {
        Some(current) => format!("0 0 {} {}", fmt(current.width), fmt(DF_PLOT_H)),
        None => format!("0 0 {} {}", fmt(DF_PLOT_W), fmt(DF_PLOT_H)),
      }
      role="img"
      aria-label=move || plot_aria_text(data.get().map_or(0, |(fix, _)| fix.used))
      focusable="false"
      inner_html=move || match plot.get() {
        Some(current) => plot_markup(&current, &t("knowledge.ardf-out-fix")),
        None => String::new(),
      }
    ></svg>
  }
}
