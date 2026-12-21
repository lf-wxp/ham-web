//! 模式尺顶部的 0–270 秒线性时间轴：8 条模式共用同一把尺。
//!
//! 刻度 0 / 60 / 120 / 180 / 240 / 270 与每条模式条共用 `sstv_time_pct` 一个位置函数；
//! 轴与刻度是装饰（`aria-hidden`），读图靠模式行里的「分辨率 · 时长」整句读数。

use ham_web_core::sstv::{SSTV_TIME_TICKS, sstv_time_pct};
use leptos::prelude::*;

use super::time_max_text;
use crate::i18n::{t, tf};
use crate::kit_modern::{flag_attr, left_style};

#[component]
pub(super) fn TimeAxis() -> impl IntoView {
  let ticks = SSTV_TIME_TICKS
    .iter()
    .map(|&(seconds, major)| {
      view! {
        <i
          class="md-sv-axis-tick"
          data-major=flag_attr(major)
          style=left_style(sstv_time_pct(f64::from(seconds)))
          aria-hidden="true"
        >
          <span>{seconds.to_string()}</span>
        </i>
      }
    })
    .collect_view();

  view! {
    <div class="md-sv-axis">
      <div class="md-sv-axis-top">
        <span class="md-sv-axis-title">{move || t("knowledge.sv-axis-title")}</span>
        <span class="md-sv-axis-note md-mono">
          {move || tf("knowledge.sv-axis-note", &[&time_max_text()])}
        </span>
      </div>
      <div class="md-sv-axis-track" aria-hidden="true">
        {ticks}
      </div>
    </div>
  }
}
