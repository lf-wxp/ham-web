//! 现代风加载动画：天线塔 + 向外扩散的电波 + 底部的摩斯点划。
//!
//! 现代风页面等待数据时不再播通用的转圈图标，而是播一台正在发信的电台：
//! 三组电波从天线顶端错峰扩散，底部的 `CQ` 摩斯点划逐拍点亮。
//! 动画本身是纯装饰（`aria-hidden`），「正在加载」的语义由调用方的
//! `role="status"` + `aria-busy` 与文案承担。

use leptos::prelude::*;

use crate::cn::cn;

/// 无线电加载动画（纯装饰）。`class` 叠加尺寸类名（如 `md-rl-sm`）。
#[component]
pub fn ModernRadioLoading(#[prop(optional, into)] class: String) -> impl IntoView {
  view! {
    <span class=cn(&["md-rl", &class]) aria-hidden="true">
      <svg class="md-rl-art" viewBox="0 0 72 48" aria-hidden="true" focusable="false">
        // 电波：以天线顶端 (36, 16) 为圆心的三组左右对称弧线，负相位错开向外扩散。
        <g>
          <g class="md-rl-wave">
            <path d="M40.3 10.5a7 7 0 0 1 0 11"></path>
            <path d="M31.7 10.5a7 7 0 0 0 0 11"></path>
          </g>
          <g class="md-rl-wave">
            <path d="M43.4 6.5a12 12 0 0 1 0 19"></path>
            <path d="M28.6 6.5a12 12 0 0 0 0 19"></path>
          </g>
          <g class="md-rl-wave">
            <path d="M46.5 2.6a17 17 0 0 1 0 26.8"></path>
            <path d="M25.5 2.6a17 17 0 0 0 0 26.8"></path>
          </g>
        </g>
        <line class="md-rl-ground" x1="26" y1="34" x2="46" y2="34"></line>
        <path class="md-rl-mast" d="M36 16v18M36 16l-4-5M36 16l4-5M31 26h10"></path>
        <circle class="md-rl-core" cx="36" cy="16" r="2.2"></circle>
        // 底部摩斯点划：CQ（-.-. --.-），逐拍点亮表示「正在发信」。
        <rect class="md-rl-key" style="--i: 0" x="1" y="40" width="8" height="3" rx="1.5"></rect>
        <circle class="md-rl-key" style="--i: 1" cx="13.5" cy="41.5" r="1.5"></circle>
        <rect class="md-rl-key" style="--i: 2" x="18" y="40" width="8" height="3" rx="1.5"></rect>
        <circle class="md-rl-key" style="--i: 3" cx="30.5" cy="41.5" r="1.5"></circle>
        <rect class="md-rl-key" style="--i: 4" x="35" y="40" width="8" height="3" rx="1.5"></rect>
        <rect class="md-rl-key" style="--i: 5" x="46" y="40" width="8" height="3" rx="1.5"></rect>
        <circle class="md-rl-key" style="--i: 6" cx="58.5" cy="41.5" r="1.5"></circle>
        <rect class="md-rl-key" style="--i: 7" x="63" y="40" width="8" height="3" rx="1.5"></rect>
      </svg>
    </span>
  }
}
