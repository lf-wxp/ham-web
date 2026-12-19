//! 页头监视器：静态测试卡（圆 + 十字 + 灰阶条 + 四角同步标记），叠在仪器屏底上。
//!
//! 只做身份与总览，不表示在线状态、不表示接收到画面，也不写分辨率 / 帧率；
//! 整块装饰，读屏跳过（`aria-hidden`）。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn AtvMonitor() -> impl IntoView {
  view! {
    <div class="md-atv-monitor" aria-hidden="true">
      <div class="md-atv-monitor-head">
        <span>{move || t("knowledge.atv-monitor-label")}</span>
        <span class="md-mono">{move || t("knowledge.atv-monitor-tag")}</span>
      </div>
      <div class="md-atv-screen">
        <svg class="md-atv-testcard" viewBox="0 0 240 150" fill="none">
          <path
            d="M10 22h220M10 38h220M10 54h220M10 70h220M10 86h220M10 102h220"
            stroke="currentColor"
            stroke-opacity="0.12"
          ></path>
          <ellipse
            cx="120"
            cy="68"
            rx="54"
            ry="42"
            stroke="currentColor"
            stroke-opacity="0.5"
          ></ellipse>
          <path
            d="M120 26v42M66 68h108"
            stroke="currentColor"
            stroke-opacity="0.24"
          ></path>
          <path d="M12 116h216" stroke="currentColor" stroke-opacity="0.5"></path>
          <g fill="currentColor">
            <rect x="18" y="122" width="48" height="9" opacity="0.5"></rect>
            <rect x="70" y="122" width="28" height="9" opacity="0.32"></rect>
            <rect x="102" y="122" width="36" height="9" opacity="0.42"></rect>
            <rect x="142" y="122" width="22" height="9" opacity="0.22"></rect>
            <rect x="168" y="122" width="48" height="9" opacity="0.14"></rect>
          </g>
          <path
            d="M12 12v6M12 12h6M228 138v-6M228 138h-6"
            stroke="currentColor"
            stroke-opacity="0.6"
          ></path>
        </svg>
      </div>
    </div>
  }
}
