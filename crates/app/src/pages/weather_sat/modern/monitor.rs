//! 页头过境窗：一条 AOS → TCA → LOS 的示意弧线与 10–15 分钟窗口条。
//!
//! 只是图形：不编码真实时间、仰角、方位或轨迹；10–15 分钟取自接收要点第 3 条
//! （`weather_pass_window`）。整块装饰，读屏跳过（`aria-hidden`）；示意注在页头
//! 右栏、由 `WeatherHead` 渲染。
//!
//! 窄屏页头右栏铺满宽度时按容器宽度重绘 viewBox 与路径：高度保持原紧凑上限，
//! 弧线与时间窗横向展开，字形与图标不拉伸（几何在 `ham_web_core::page_head_svg`）。

use ham_web_core::page_head_svg::weather_pass_geometry;
use ham_web_core::weather_sat::weather_pass_window;
use leptos::html;
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::use_box_width;

#[component]
pub(super) fn PassMonitor() -> impl IntoView {
  let screen = NodeRef::<html::Div>::new();
  let width = use_box_width(screen);
  let geo = move || weather_pass_geometry(width.get());

  view! {
    <div class="md-ws-monitor" aria-hidden="true">
      <div class="md-ws-monitor-head">
        <span>{move || t("knowledge.ws-monitor-label")}</span>
        <span class="md-mono">{move || t("knowledge.ws-monitor-tag")}</span>
      </div>
      <div class="md-ws-screen" node_ref=screen>
        <svg
          class="md-ws-pass-svg"
          viewBox=move || geo().view_box
          fill="none"
          aria-hidden="true"
        >
          <path
            d=move || geo().h_grid
            stroke="currentColor"
            stroke-opacity="0.07"
          ></path>
          <path
            d=move || geo().v_grid
            stroke="currentColor"
            stroke-opacity="0.05"
          ></path>
          <path
            d=move || geo().horizon
            stroke="currentColor"
            stroke-opacity="0.45"
          ></path>
          <path
            d=move || geo().arc
            stroke="currentColor"
            stroke-opacity="0.5"
            stroke-dasharray="3 4"
          ></path>
          <path
            d=move || geo().center_line
            stroke="currentColor"
            stroke-opacity="0.18"
            stroke-dasharray="2 4"
          ></path>
          <rect
            x=move || geo().satellite_rect_x
            y="54"
            width="10"
            height="10"
            rx="1"
            stroke="currentColor"
            stroke-width="1.4"
          ></rect>
          <path
            d=move || geo().satellite_marks
            stroke="currentColor"
            stroke-opacity="0.8"
          ></path>
          <path
            d="M24 124v-15M18 113l6-4 6 4"
            stroke="currentColor"
            stroke-opacity="0.7"
          ></path>
          <path d="M18 124h12" stroke="currentColor" stroke-opacity="0.5"></path>
          <text
            x="10"
            y="118"
            font-size="8.5"
            letter-spacing="0.06em"
          >
            "AOS"
          </text>
          <text
            x=move || geo().tca_x
            y="45"
            text-anchor="middle"
            font-size="8.5"
            letter-spacing="0.06em"
          >
            "TCA"
          </text>
          <text
            x=move || geo().los_x
            y="118"
            text-anchor="end"
            font-size="8.5"
            letter-spacing="0.06em"
          >
            "LOS"
          </text>
          <path
            d=move || geo().window_bar
            stroke="currentColor"
            stroke-opacity="0.5"
          ></path>
          <text
            x=move || geo().pass_x
            y="150"
            text-anchor="middle"
            font-size="8.5"
            letter-spacing="0.08em"
          >
            {move || tf("knowledge.ws-pass-label", &[weather_pass_window()])}
          </text>
        </svg>
      </div>
    </div>
  }
}
