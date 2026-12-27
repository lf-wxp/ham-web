//! 方向图台中间一栏：头行（`归一化方向图 / PATTERN` + `示意 · 非仿真`）+ 360 × 360 极坐标图 +
//! 三项图例。
//!
//! 方位图画 4 个整圆环 + 十字轴 + 0°/90°/180°/270°；仰角图画 4 个 1/4 弧 + 地平线 / 天顶轴 +
//! 0°/45°/90°。曲线按 `pattern_path` 72 点采样并归一化，方位 accent、仰角 blue；
//! 只有 SVG 是 `role="img"`，图例与读图注在它外面。

use ham_web_core::antenna_modeling::pattern_path;
use ham_web_core::antenna_pattern::PatternKind;
use leptos::prelude::*;

use crate::i18n::t;

const RINGS: [f64; 4] = [37.5, 75.0, 112.5, 150.0];

#[component]
pub(super) fn AmtPatternStage(
  selected: RwSignal<PatternKind>,
  height_wl: RwSignal<f64>,
) -> impl IntoView {
  let path =
    Memo::new(move |_| pattern_path(selected.get(), height_wl.get(), 180.0, 180.0, 150.0, 72));

  view! {
    <div class="md-amt-stage">
      <div class="md-amt-stage-head">
        <span>{move || t("knowledge.amt-stage-title")}</span>
        <span class="md-mono">{move || t("knowledge.amt-stage-flag")}</span>
      </div>
      <svg
        class="md-amt-plot"
        viewBox="0 0 360 360"
        role="img"
        aria-label=move || t("knowledge.amt-plot-aria")
      >
        <circle class="md-amt-plot-center" cx="180" cy="180" r="2"></circle>
        {move || {
          if selected.get().is_elevation() {
            view! {
              <g data-plane="el" aria-hidden="true">
                {RINGS
                  .iter()
                  .map(|&r| {
                    view! {
                      <path
                        class="md-amt-axis-ring"
                        d=format!("M{} 180A{r} {r} 0 0 0 180 {}", 180.0 + r, 180.0 - r)
                      ></path>
                    }
                  })
                  .collect_view()}
                <path class="md-amt-axis-line" d="M30 180H330M180 180V30"></path>
                <text class="md-amt-axis-lab" x="330" y="174">"0°"</text>
                <text class="md-amt-axis-lab" x="292" y="74">"45°"</text>
                <text class="md-amt-axis-lab" x="180" y="26" text-anchor="middle">"90°"</text>
              </g>
            }
            .into_any()
          } else {
            view! {
              <g data-plane="az" aria-hidden="true">
                {RINGS
                  .iter()
                  .map(|&r| {
                    view! {
                      <circle class="md-amt-axis-ring" cx="180" cy="180" r=r></circle>
                    }
                  })
                  .collect_view()}
                <path class="md-amt-axis-line" d="M30 180H330M180 30V330"></path>
                <text class="md-amt-axis-lab" x="330" y="174">"0°"</text>
                <text class="md-amt-axis-lab" x="180" y="26" text-anchor="middle">"90°"</text>
                <text class="md-amt-axis-lab" x="30" y="174" text-anchor="end">"180°"</text>
                <text class="md-amt-axis-lab" x="180" y="344" text-anchor="middle">"270°"</text>
              </g>
            }
            .into_any()
          }
        }}
        <path
          class="md-amt-shape"
          data-group=move || if selected.get().is_elevation() { "el" } else { "az" }
          d=move || path.get()
        ></path>
      </svg>
      <div
        class="md-amt-plot-legend"
        role="list"
        aria-label=move || t("knowledge.amt-legend-aria")
      >
        <span role="listitem">
          <i class="md-amt-legend-shape" aria-hidden="true"></i>
          {move || t("knowledge.amt-legend-curve")}
        </span>
        <span role="listitem">
          <i class="md-amt-legend-ring" aria-hidden="true"></i>
          {move || t("knowledge.amt-legend-ring")}
        </span>
        <span role="listitem" class="md-mono">
          {move || t("knowledge.amt-legend-angle")}
        </span>
      </div>
    </div>
  }
}
