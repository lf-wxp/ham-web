//! 页头接收屏：一帧静止图像被逐行扫出，扫描线以上已显影、以下只留扫描行，
//! 下方 `VIS / SYNC / PIXELS` 信号条。
//!
//! 16:9 只是屏幕画布，不是 SSTV 模式的真实分辨率；整块装饰，读屏跳过
//! （`aria-hidden`）。脚注在页头右栏、由 `SstvHead` 渲染。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn SstvMonitor() -> impl IntoView {
  view! {
    <div class="md-sv-monitor" aria-hidden="true">
      <div class="md-sv-monitor-head">
        <span>{move || t("knowledge.sv-monitor-label")}</span>
        <span class="md-mono">{move || t("knowledge.sv-monitor-tag")}</span>
      </div>
      <div class="md-sv-screen">
        <svg class="md-sv-screen-svg" viewBox="0 0 240 135" fill="none" aria-hidden="true">
          <rect
            x="8"
            y="8"
            width="224"
            height="119"
            stroke="currentColor"
            stroke-opacity="0.45"
          ></rect>
          <path
            d="M8 21h224M8 34h224M8 47h224M8 60h224M8 73h224M8 86h224M8 99h224M8 112h224"
            stroke="currentColor"
            stroke-opacity="0.08"
          ></path>
          <circle cx="156" cy="47" r="21" stroke="currentColor" stroke-opacity="0.55"></circle>
          <path
            d="M8 88c20-10 34-26 54-22s26 14 44 10 30-16 48-14 22 6 30 8"
            stroke="currentColor"
            stroke-opacity="0.45"
          ></path>
          <path d="M8 94h224" stroke="currentColor" stroke-width="2"></path>
          <circle cx="12" cy="94" r="2.6" fill="currentColor"></circle>
          <path
            d="M4 21h4M4 47h4M4 73h4M4 99h4M4 112h4"
            stroke="currentColor"
            stroke-opacity="0.5"
          ></path>
          <path
            d="M8 12v-3M8 12H5M232 123v3M232 123h3"
            stroke="currentColor"
            stroke-opacity="0.6"
          ></path>
          <path
            d="M8 123h224"
            stroke="currentColor"
            stroke-opacity="0.2"
            stroke-dasharray="2 4"
          ></path>
        </svg>
      </div>
      <div class="md-sv-ribbon">
        <span class="md-sv-ribbon-cell md-mono">{move || t("knowledge.sv-ribbon-vis")}</span>
        <span class="md-sv-ribbon-cell md-mono">{move || t("knowledge.sv-ribbon-sync")}</span>
        <span class="md-sv-ribbon-cell md-mono">{move || t("knowledge.sv-ribbon-pixels")}</span>
      </div>
    </div>
  }
}
