//! 主时基面板：UTC 读数 + FT8 四格 / FT4 八格两条 60 秒带 + 共用轴。
//!
//! 时间计算全在 `ham_web_core::slot_clock`（有单测）；这里只负责每 100 ms 取一次
//! 本机时钟并画出来，与像素风 `components::slot_clock::SlotClock` 共用 core 的格式化函数。
//! 时隙剩余读数挂 `role="timer"`（0.1 秒刷新不该被读屏播报）；读不出时钟时不画读数。

use std::time::Duration;

use ham_web_core::slot_clock::{self, minute_axis_ticks};
use leptos::prelude::*;

use super::clock_lane::ClockLane;
use super::panel_foot::PanelFoot;
use super::{FT8_SLOT_MODES, TICK_MS, time_meta_text};
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, PanelTitleTag, left_style};
use crate::ui::TextValue;

fn now_ms() -> f64 {
  js_sys::Date::now()
}

#[component]
pub(super) fn TimeBase() -> impl IntoView {
  let now = RwSignal::new(now_ms());
  if let Ok(handle) =
    set_interval_with_handle(move || now.set(now_ms()), Duration::from_millis(TICK_MS))
  {
    on_cleanup(move || handle.clear());
  }

  let utc =
    move || slot_clock::utc_clock(now.get()).map_or_else(String::new, slot_clock::format_utc_clock);

  let lanes = FT8_SLOT_MODES
    .iter()
    .map(|&spec| view! { <ClockLane spec=spec now=now /> })
    .collect_view();

  let ticks = minute_axis_ticks(&slot_clock::FT8)
    .into_iter()
    .map(|(secs, pct)| {
      view! {
        <span style=left_style(pct)>{format!(":{secs:02}")}</span>
      }
    })
    .collect_view();

  view! {
    <div data-slot="slot-clock">
      <ModernPanel
        class="md-ft8-time"
        title_tag=PanelTitleTag::H2
        flush=true
        title=TextValue::i18n("knowledge.ft8-time-panel")
        meta=TextValue::from(Signal::derive(time_meta_text))
      >
        <div class="md-ft8-base-body">
          <div class="md-ft8-utc">
            <span class="md-ft8-utc-label md-mono">{move || t("knowledge.ft8-utc-label")}</span>
            <span class="md-ft8-utc-clock md-mono" data-slot="slot-utc" role="timer">
              {move || utc()}
            </span>
            <span class="md-ft8-live">
              <i aria-hidden="true"></i>
              {move || tf("knowledge.ft8-live-rate", &[&TICK_MS.to_string()])}
            </span>
            <span class="md-ft8-utc-note">{move || t("knowledge.ft8-utc-note")}</span>
          </div>
          <div class="md-ft8-tapes">
            {lanes}
            <div class="md-ft8-axis" aria-hidden="true">{ticks}</div>
          </div>
        </div>
        <PanelFoot>{move || t("tools.slot-clock-note")}</PanelFoot>
      </ModernPanel>
    </div>
  }
}
