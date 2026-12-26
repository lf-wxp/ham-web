//! 01 根数尺：0–120 根刻度，75% 处是 FCC 广播口径的 90 根；
//! 图例两行（≥ 90 根 / 120 根）与读图注。

use ham_web_core::antenna_topics::{ATP_RADIAL_BEST, ATP_RADIAL_GOOD};
use leptos::prelude::*;

use super::labels::{radial_best_text, radial_good_text, radial_mark_text};
use crate::i18n::t;

#[component]
pub(super) fn AtpRadialFigure() -> impl IntoView {
  let mark = radial_mark_text();
  let fill_style = format!("width:{mark}");
  let left_style = format!("left:{mark}");
  let axis_90_style = format!("left:{mark}");
  let good = radial_good_text();
  let best = radial_best_text();
  let good_no = ATP_RADIAL_GOOD.to_string();
  let best_no = ATP_RADIAL_BEST.to_string();

  view! {
    <div class="md-atp-radial">
      <div class="md-atp-radial-track" aria-hidden="true">
        <i class="md-atp-radial-fill" style=fill_style.clone()></i>
        <i class="md-atp-radial-ext" style=left_style.clone()></i>
        <i class="md-atp-radial-mark" style=left_style></i>
      </div>
      <div class="md-atp-radial-axis md-mono" aria-hidden="true">
        <span>"0"</span>
        <span style=axis_90_style>{good_no}</span>
        <span>{best_no}</span>
      </div>
      <div class="md-atp-radial-legend">
        <span>
          <b class="md-mono">{good}</b>
          <i>{move || t("knowledge.atp-radial-good-note")}</i>
        </span>
        <span>
          <b class="md-mono">{best}</b>
          <i>{move || t("knowledge.atp-radial-best-note")}</i>
        </span>
      </div>
      <p class="md-atp-rig-note">{move || t("knowledge.atp-radial-note")}</p>
    </div>
  }
}
