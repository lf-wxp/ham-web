//! 页头接收屏：一帧静止图像被逐行扫出，扫描线以上已显影、以下只留扫描行，
//! 下方 `VIS / SYNC / PIXELS` 信号条。
//!
//! 16:9 只是屏幕画布，不是 SSTV 模式的真实分辨率；整块装饰，读屏跳过
//! （`aria-hidden`）。脚注在页头右栏、由 `SstvHead` 渲染。
//!
//! 窄屏页头右栏铺满宽度时按容器宽度重绘 viewBox 与路径：高度保持原紧凑上限，
//! 波形与扫描线横向展开，太阳与扫描游标仍为正圆（几何在 `ham_web_core::page_head_svg`）。

use ham_web_core::page_head_svg::sstv_screen_geometry;
use leptos::html;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::use_box_width;

#[component]
pub(super) fn SstvMonitor() -> impl IntoView {
  let screen = NodeRef::<html::Div>::new();
  let width = use_box_width(screen);
  let geo = move || sstv_screen_geometry(width.get());

  view! {
    <div class="md-sv-monitor" aria-hidden="true">
      <div class="md-sv-monitor-head">
        <span>{move || t("knowledge.sv-monitor-label")}</span>
        <span class="md-mono">{move || t("knowledge.sv-monitor-tag")}</span>
      </div>
      <div class="md-sv-screen" node_ref=screen>
        <svg
          class="md-sv-screen-svg"
          viewBox=move || geo().view_box
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="8"
            y="8"
            width=move || geo().frame_width
            height="119"
            stroke="currentColor"
            stroke-opacity="0.45"
          ></rect>
          <path
            d=move || geo().scan_lines
            stroke="currentColor"
            stroke-opacity="0.08"
          ></path>
          <circle
            cx=move || geo().sun_x
            cy="47"
            r="21"
            stroke="currentColor"
            stroke-opacity="0.55"
          ></circle>
          <path
            d=move || geo().wave
            stroke="currentColor"
            stroke-opacity="0.45"
          ></path>
          <path
            d=move || geo().baseline
            stroke="currentColor"
            stroke-width="2"
          ></path>
          <circle cx="12" cy="94" r="2.6" fill="currentColor"></circle>
          <path
            d="M4 21h4M4 47h4M4 73h4M4 99h4M4 112h4"
            stroke="currentColor"
            stroke-opacity="0.5"
          ></path>
          <path
            d=move || geo().corners
            stroke="currentColor"
            stroke-opacity="0.6"
          ></path>
          <path
            d=move || geo().dashed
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
