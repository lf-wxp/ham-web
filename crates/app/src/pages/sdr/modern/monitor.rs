//! 页头监看：20 根频谱柱 + 5px 周期瀑布条纹 + 载波竖带 + I/Q 双曲线。
//!
//! 只表达「频谱 / 时间 / 正交」三个形态，不标任何频率、dBm 或采样率；
//! 柱高与峰值柱来自 `ham_web_core::sdr::{SDR_MONITOR_BARS, SDR_MONITOR_PEAKS}`。
//! 装饰图形 `aria-hidden`，读图提示是可见文本；<480 整块收起。
//! Q 比 I 滞后四分之一周期（13 个横轴单位），首尾各取半段贝塞尔曲线。

use ham_web_core::sdr::{SDR_MONITOR_BARS, SDR_MONITOR_PEAKS};
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn SdrMonitor() -> impl IntoView {
  let bars = SDR_MONITOR_BARS
    .into_iter()
    .enumerate()
    .map(|(index, height)| {
      view! {
        <i
          data-on=flag_attr(SDR_MONITOR_PEAKS.contains(&index))
          style=format!("height:{height}%")
        ></i>
      }
    })
    .collect_view();

  view! {
    <div class="md-sdr-monitor">
      <div class="md-sdr-monitor-head">
        <span>{move || t("knowledge.sdr-monitor-title")}</span>
        <span class="md-mono">"f → · t ↓"</span>
      </div>
      <div class="md-sdr-screen" aria-hidden="true">
        <div class="md-sdr-screen-bars">{bars}</div>
        <div class="md-sdr-screen-fall"></div>
        <span class="md-sdr-screen-carrier"></span>
        <span class="md-sdr-screen-tick md-mono">"f"</span>
      </div>
      <div class="md-sdr-monitor-foot">
        <div class="md-sdr-iq">
          <div class="md-sdr-iq-head">
            <span>"I / Q"</span>
            <span class="md-mono">{move || t("knowledge.sdr-iq-quadrature")}</span>
          </div>
          <svg class="md-sdr-iq-svg" viewBox="0 0 132 32" fill="none" aria-hidden="true">
            <path class="md-sdr-iq-axis" d="M2 16h128"></path>
            <path
              class="md-sdr-iq-i"
              d="M2 16c9-10 17-10 26 0s17 10 26 0 17-10 26 0 17 10 26 0 17-10 26 0"
            ></path>
            <path
              class="md-sdr-iq-q"
              d="M2 23.5c4.25 0 8.5-2.5 13-7.5c9-10 17-10 26 0s17 10 26 0 17-10 26 0 17 10 26 0c4.5-5 8.75-7.5 13-7.5"
            ></path>
          </svg>
        </div>
        <span class="md-sdr-monitor-note md-mono">
          {move || t("knowledge.sdr-monitor-note")}
        </span>
      </div>
    </div>
  }
}
