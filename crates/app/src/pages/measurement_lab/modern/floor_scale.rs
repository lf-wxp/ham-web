//! 01 方向性下限尺：`另一个方向的误差 / DIRECTIVITY FLOOR`（约 20 dB）+ 1.0–3.0 比例尺 +
//! 红色不可信区（< 1.2）+ 整句原文。
//!
//! 比例尺位置由 `measurement_lab_floor_tick_pct`（core）按方向性常量派生（1.2 → 10%、
//! 1.5 → 25%），不写死像素；红色只用于此处的不可信区与旗标，文字取 `--md-danger-ink`
//! （≥ 4.5:1）。

use ham_web_core::meters::{
  MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR, MEASUREMENT_LAB_FLOOR_SCALE_SWR,
  measurement_lab_floor_tick_pct,
};
use leptos::prelude::*;

use super::labels::{dec, floor_aria_text, floor_db_text, floor_flag_text};
use crate::i18n::t;

#[component]
pub(super) fn MlabFloorScale() -> impl IntoView {
  let zone_left = move || {
    format!(
      "{:.2}%",
      measurement_lab_floor_tick_pct(MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR)
    )
  };
  let ticks = MEASUREMENT_LAB_FLOOR_SCALE_SWR
    .iter()
    .map(|&value| {
      let left = format!("left:{:.2}%", measurement_lab_floor_tick_pct(value));
      view! { <span style=left>{move || dec(value)}</span> }
    })
    .collect_view();

  view! {
    <div class="md-mlab-floor" data-tone="red">
      <div class="md-mlab-floor-head">
        <span>{move || t("knowledge.mlab-floor-head")}</span>
        <span class="md-mono">{move || floor_db_text()}</span>
      </div>
      <div class="md-mlab-floor-body">
        <div
          class="md-mlab-floor-scale"
          role="img"
          aria-label=floor_aria_text
        >
          <div class="md-mlab-floor-track">
            <span class="md-mlab-floor-zone" style=move || format!("width:{}", zone_left())></span>
            <span class="md-mlab-floor-mark" style=move || format!("left:{}", zone_left())></span>
          </div>
          <div class="md-mlab-floor-ticks md-mono" aria-hidden="true">
            {ticks}
          </div>
          <span
            class="md-mlab-floor-flag md-mono"
            style=move || format!("left:{}", zone_left())
          >
            {move || floor_flag_text()}
          </span>
        </div>
        <p class="md-mlab-floor-copy">{move || t("measurement.directivity-note")}</p>
      </div>
    </div>
  }
}
