//! 共用频率尺：8–52 GHz 线性刻度 + 3 枚波段位置针（按中心频率落位，不按带宽画宽）。
//!
//! 刻度与针的百分比位置由 `mw_axis_pos` / `mw_band_pin_pos` 从 core 的起止频率派生；
//! 外框 `role="img"` + 三语 `aria-label`，内部刻度与针 `aria-hidden`；只标先后位置。

use ham_web_core::microwave::{MW_AXIS_TICKS, MW_BAND_META, mw_axis_pos, mw_band_pin_pos};
use leptos::prelude::*;

use super::labels::{axis_aria_text, axis_range_text};
use crate::i18n::t;
use crate::kit_modern::left_style;

/// 刻度读数：整数 GHz 不写小数（`10` / `20`），否则保留原值。
fn tick_label(ghz: f64) -> String {
  if ghz.fract() == 0.0 {
    format!("{ghz:.0}")
  } else {
    format!("{ghz}")
  }
}

#[component]
pub(super) fn MwAxis() -> impl IntoView {
  let last = MW_AXIS_TICKS.len() - 1;
  let ticks = MW_AXIS_TICKS
    .iter()
    .enumerate()
    .map(|(index, ghz)| {
      let edge = if index == 0 {
        "start"
      } else if index == last {
        "end"
      } else {
        "mid"
      };
      let label = tick_label(*ghz);
      view! {
        <i class="md-mw-axis-tick" data-edge=edge style=left_style(mw_axis_pos(*ghz)) aria-hidden="true">
          <span class="md-mono">{label}</span>
        </i>
      }
    })
    .collect_view();

  let pins = MW_BAND_META
    .iter()
    .map(|meta| {
      let edge = if meta.no == "01" {
        "start"
      } else if meta.no == "03" {
        "end"
      } else {
        "mid"
      };
      let tone = meta.tone;
      let wave = meta.wave;
      view! {
        <i
          class="md-mw-axis-pin"
          data-tone=tone
          data-edge=edge
          style=left_style(mw_band_pin_pos(meta))
          aria-hidden="true"
        >
          <b class="md-mono">{wave}</b>
          <span></span>
        </i>
      }
    })
    .collect_view();

  view! {
    <div class="md-mw-axis">
      <div class="md-mw-axis-head">
        <span>{move || t("knowledge.mw-axis-title")}</span>
        <span class="md-mono">{move || axis_range_text()}</span>
      </div>
      <div class="md-mw-axis-track" role="img" aria-label=Signal::derive(axis_aria_text)>
        <span class="md-mw-axis-line" aria-hidden="true"></span>
        {ticks}
        {pins}
      </div>
      <p class="md-mw-axis-note">{move || t("knowledge.mw-axis-note")}</p>
    </div>
  }
}
