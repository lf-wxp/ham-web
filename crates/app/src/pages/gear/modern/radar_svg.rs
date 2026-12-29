//! 六轴雷达图的 SVG：把各机型的归一化值画成多边形。
//!
//! 几何（顶点坐标、轴名排版、视口大小）都在 `ham_web_core::gear_score`，这里只做缩放、
//! 翻转与配色：核心给的是**数学坐标**（y 向上、半径 1），SVG 的 y 朝下，所以取负号即可。
//! 视口按当前语言的轴名实宽撑开（`radar_viewbox`），不写死设计板的 440×400 —— 西语轴名
//! 比中文长一倍，写死宽度必然裁字。

use ham_web_core::gear::Gear;
use ham_web_core::gear_score::{
  Axis, LABEL_FONT, LABEL_RADIUS, LabelAnchor, radar_points, radar_viewbox,
};
use leptos::prelude::*;

use super::super::shared::axis_label;
use super::GearSeries;
use super::labels::radar_aria_text;

/// 网格环（25 / 50 / 75 / 100%）。
const RINGS: [f64; 4] = [0.25, 0.5, 0.75, 1.0];

/// 归一化值 → SVG 多边形的 `points`（y 翻转；数值被核心夹在 0–1）。
fn polygon_points(values: &[f64]) -> String {
  radar_points(values)
    .into_iter()
    .map(|(x, y)| format!("{x:.4},{:.4}", -y))
    .collect::<Vec<_>>()
    .join(" ")
}

/// 一条轴的名字 + 它在图上的落点与对齐方式。
struct AxisLabel {
  text: String,
  anchor: &'static str,
  x: f64,
  y: f64,
}

/// 按轴序算好每个标签的文字与位置（视口与渲染共用同一份）。
fn axis_labels(axes: &[Axis]) -> Vec<AxisLabel> {
  let n = axes.len().max(1);
  axes
    .iter()
    .map(|&a| axis_label(a))
    .zip(radar_points(&vec![LABEL_RADIUS; n]))
    .map(|(text, (x, y))| AxisLabel {
      text,
      anchor: LabelAnchor::of(x).css(),
      x,
      y,
    })
    .collect()
}

#[component]
pub(super) fn GearRadarSvg(
  models: Vec<&'static Gear>,
  axes: Vec<Axis>,
  series: Vec<GearSeries>,
) -> impl IntoView {
  let n = axes.len().max(1);
  let labels = axis_labels(&axes);
  let ring_points: Vec<String> = RINGS.iter().map(|r| polygon_points(&vec![*r; n])).collect();
  let spokes: Vec<(f64, f64)> = radar_points(&vec![1.0; n]);
  // 视口按轴名实宽撑开：不同语言的文字长度差一倍以上。
  let (vx, vy, vw, vh) = radar_viewbox(&labels.iter().map(|l| l.text.clone()).collect::<Vec<_>>());
  let view_box = format!("{vx:.3} {vy:.3} {vw:.3} {vh:.3}");
  let aria = radar_aria_text(&models, &axes);

  view! {
    <svg viewBox=view_box class="md-gear-radar-svg" role="img" aria-label=aria>
      {ring_points
        .into_iter()
        .map(|points| {
          view! {
            <polygon
              points=points
              class="md-gear-radar-ring"
              stroke-width="0.01"
            />
          }
        })
        .collect_view()}
      {spokes
        .into_iter()
        .map(|(x, y)| {
          view! {
            <line
              x1="0"
              y1="0"
              x2=x
              y2=-y
              class="md-gear-radar-spoke"
              stroke-width="0.01"
            />
          }
        })
        .collect_view()}
      {series
        .into_iter()
        .map(|s| {
          if s.dashed {
            // 虚线用屏幕像素而不是用户单位：viewBox 只有几个单位宽，用户单位下的
            // `4 3` 会变成几乎实线。`vector-effect` 同时把线宽也固定成 2px。
            view! {
              <polygon
                points=polygon_points(&s.values)
                class="md-gear-radar-poly md-gear-radar-dash"
                data-series=s.color.to_string()
                stroke-width="2"
                stroke-dasharray="4 3"
                vector-effect="non-scaling-stroke"
                stroke-linejoin="round"
              />
            }
              .into_any()
          } else {
            view! {
              <polygon
                points=polygon_points(&s.values)
                class="md-gear-radar-poly"
                data-series=s.color.to_string()
                stroke-width="0.02"
                stroke-linejoin="round"
              />
            }
              .into_any()
          }
        })
        .collect_view()}
      {labels
        .into_iter()
        .map(|l| {
          view! {
            <text
              x=l.x
              y=-l.y
              text-anchor=l.anchor
              dominant-baseline="middle"
              class="md-gear-radar-label"
              style=format!("font-size: {LABEL_FONT}px")
            >
              {l.text}
            </text>
          }
        })
        .collect_view()}
    </svg>
  }
}
