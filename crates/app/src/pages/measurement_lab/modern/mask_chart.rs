//! 01 掩盖曲线屏：`viewBox` 560×312，按 SVG 自身盒子的宽高比换算（`fit_svg_geometry`）。
//!
//! 虚线 = 无损对角线；实线 = 当前单程损耗；阴影 = 被掩盖的区间；竖导引线 + 两个点标
//! 表头 3.0 与天线端真值。纵轴 12:1 截断；曲线按 `swr_at_antenna` 逐点采样，只画形态与
//! 当前损耗下的读数，不标功率、频率或电缆型号。

use ham_web_core::meters::{
  MEASUREMENT_LAB_CHART_CLAMP_SWR, MEASUREMENT_LAB_CHART_MAX_METER_SWR,
  MEASUREMENT_LAB_CHART_X_GRID_SWR, MEASUREMENT_LAB_CHART_Y_GRID_SWR, MEASUREMENT_LAB_METER_SWR,
  swr_at_antenna,
};
use ham_web_core::page_head_svg::fit_svg_geometry;
use leptos::prelude::*;
use leptos::svg;

use super::labels::chart_aria_text;
use crate::i18n::decimal_comma;
use crate::kit_modern::use_svg_size;

/// 掩盖曲线的原始 `viewBox` 宽高（与设计板 `S9.mlabMaskChart` 一致）。
pub(super) const CHART_VIEW_WIDTH: f64 = 560.0;
pub(super) const CHART_VIEW_HEIGHT: f64 = 312.0;

/// 坐标保留一位小数（SVG 坐标与设计板 `toFixed(1)` 同口径，始终用点号）。
fn coord(value: f64) -> String {
  format!("{value:.1}")
}

/// 图内读数标签（`METER 3.0` / `TRUE 3.6`）：按当前语言的小数分隔符。
fn label_num(value: f64, comma: bool) -> String {
  let text = format!("{value:.1}");
  if comma { text.replace('.', ",") } else { text }
}

/// 采样并拼出掩盖曲线的内部 SVG 标记；`comma` 只影响图内的数字标签。
pub(super) fn mask_chart_markup(loss_db: f64, comma: bool) -> String {
  let x0 = 64.0;
  let x1 = 536.0;
  let y1 = 268.0;
  let y12 = 44.0;
  let clamp = MEASUREMENT_LAB_CHART_CLAMP_SWR;
  let meter_span = MEASUREMENT_LAB_CHART_MAX_METER_SWR - 1.0;
  let sx = |meter: f64| x0 + ((meter - 1.0) / meter_span) * (x1 - x0);
  let sy = |truth: f64| y1 - ((truth.min(clamp) - 1.0) / (clamp - 1.0)) * (y1 - y12);

  let mut diag = Vec::with_capacity(25);
  let mut curve = Vec::with_capacity(25);
  for i in 0..=24 {
    let meter = 1.0 + f64::from(i) * meter_span / 24.0;
    let truth = swr_at_antenna(meter, loss_db);
    diag.push(format!("{},{}", coord(sx(meter)), coord(sy(meter))));
    curve.push(format!("{},{}", coord(sx(meter)), coord(sy(truth))));
  }
  let mut shade = diag.clone();
  shade.extend(curve.iter().rev().cloned());

  let grid_y = MEASUREMENT_LAB_CHART_Y_GRID_SWR
    .iter()
    .map(|&g| {
      let y = sy(g);
      format!(
        r#"<path d="M{} {}H{}"></path><text x="{}" y="{}" text-anchor="end">{}</text>"#,
        coord(x0),
        coord(y),
        coord(x1),
        coord(x0 - 8.0),
        coord(y + 3.0),
        g as i32
      )
    })
    .collect::<String>();
  let grid_x = MEASUREMENT_LAB_CHART_X_GRID_SWR
    .iter()
    .map(|&g| {
      let x = sx(g);
      format!(
        r#"<path d="M{} {}V{}"></path><text x="{}" y="{}" text-anchor="middle">{}</text>"#,
        coord(x),
        coord(y12),
        coord(y1),
        coord(x),
        coord(y1 + 16.0),
        g as i32
      )
    })
    .collect::<String>();
  let clamp_label = format!("{clamp:.0}");

  let meter_swr = MEASUREMENT_LAB_METER_SWR;
  let truth_at_meter = swr_at_antenna(meter_swr, loss_db);
  let cx = sx(meter_swr);
  let cy = sy(truth_at_meter);
  let dy = sy(meter_swr);
  let meter_label = label_num(meter_swr, comma);
  let truth_label = label_num(truth_at_meter, comma);

  // 图内微标（METER / TRUE / CLAMP）按设计板作为固定仪表符号，与 TX / SWR 同口径不随语言翻译；
  // 读图语义由 SVG 的本地化 aria-label 承担。数值标签仍按语言切小数分隔符。
  format!(
    concat!(
      r#"<g class="md-mlab-chart-grid" aria-hidden="true">{grid_y}{grid_x}</g>"#,
      r#"<path class="md-mlab-chart-axis" d="M{x0} {y12}V{y1}H{x1}" aria-hidden="true"></path>"#,
      r#"<polygon class="md-mlab-chart-shade" points="{shade}" aria-hidden="true"></polygon>"#,
      r#"<polyline class="md-mlab-chart-diag" points="{diag}" aria-hidden="true"></polyline>"#,
      r#"<polyline class="md-mlab-chart-curve" points="{curve}" aria-hidden="true"></polyline>"#,
      r#"<path class="md-mlab-chart-guide" d="M{cx} {cy}V{y1}" aria-hidden="true"></path>"#,
      r#"<circle class="md-mlab-chart-dot" cx="{cx}" cy="{cy}" r="5" aria-hidden="true"></circle>"#,
      r#"<circle class="md-mlab-chart-dot-diag" cx="{cx}" cy="{dy}" r="3.5" aria-hidden="true"></circle>"#,
      r#"<text class="md-mlab-chart-lab md-mlab-chart-lab--meter" x="{cx}" y="{meter_y}" text-anchor="middle">METER {meter_label}</text>"#,
      r#"<text class="md-mlab-chart-lab md-mlab-chart-lab--true" x="{true_x}" y="{true_y}">TRUE {truth_label}</text>"#,
      r#"<text class="md-mlab-chart-lab" x="{x1}" y="{clamp_y}" text-anchor="end">CLAMP {clamp_label}:1</text>"#,
      r#"<text class="md-mlab-chart-lab" x="{true_axis_x}" y="{true_axis_y}" text-anchor="end">TRUE</text>"#,
      r#"<text class="md-mlab-chart-lab" x="{x1}" y="{meter_axis_y}" text-anchor="end">METER</text>"#,
    ),
    grid_y = grid_y,
    grid_x = grid_x,
    x0 = coord(x0),
    x1 = coord(x1),
    y1 = coord(y1),
    y12 = coord(y12),
    shade = shade.join(" "),
    diag = diag.join(" "),
    curve = curve.join(" "),
    cx = coord(cx),
    cy = coord(cy),
    dy = coord(dy),
    meter_y = coord(y1 + 34.0),
    true_x = coord(cx + 12.0),
    true_y = coord(cy + 20.0),
    clamp_y = coord(y12 - 12.0),
    true_axis_x = coord(x0 - 8.0),
    true_axis_y = coord(y12 - 10.0),
    meter_axis_y = coord(y1 + 34.0),
    meter_label = meter_label,
    truth_label = truth_label,
    clamp_label = clamp_label,
  )
}

/// 掩盖曲线图：随损耗重采样，`aria-label` 同步当前损耗与真值。
#[component]
pub(super) fn MlabMaskChart(loss_db: RwSignal<f64>) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let fit = Memo::new(move |_| {
    let markup = mask_chart_markup(loss_db.get(), decimal_comma());
    fit_svg_geometry(
      CHART_VIEW_WIDTH,
      CHART_VIEW_HEIGHT,
      width.get(),
      height.get(),
      &markup,
    )
  });

  view! {
    <svg
      class="md-mlab-chart-svg"
      node_ref=glyph
      viewBox=move || fit.with(|g| g.view_box.clone())
      fill="none"
      role="img"
      aria-label=move || chart_aria_text(loss_db.get())
      focusable="false"
      inner_html=move || fit.with(|g| g.markup.clone())
    ></svg>
  }
}
