//! 术语图示（装饰）：四种卡共用 64×48 画布，只用 `currentColor`。
//!
//! - apt（整段图像）：画面框 + 扫描线 + 波形 + 扫描块 + 左右刻度；
//! - lrpt（数字位）：8 根高低位柱与顶部虚线；
//! - wefax（短波传真）：纸面横线 + 波形 + 正弦载波；
//! - qfh（四臂螺旋）：双圈螺旋 + 桅杆 + 顶部横臂。
//!
//! 图只表达概念形态，不表示真实带宽、速率或天线尺寸；读屏跳过。

use leptos::prelude::*;

/// LRPT 位柱的高低序列（装饰，不表示任何真实比特值）。
const LRPT_BITS: [bool; 8] = [true, false, true, true, false, false, true, false];

#[component]
pub(super) fn TermGlyph(kind: &'static str) -> impl IntoView {
  if kind == "lrpt" {
    let bars = LRPT_BITS
      .iter()
      .enumerate()
      .map(|(index, &bit)| {
        let x = 7.0 + index as f64 * 6.4;
        let (y, height, fill_opacity, stroke_opacity) = if bit {
          (12, 24, "0.55", "0.7")
        } else {
          (22, 14, "0.18", "0.3")
        };
        view! {
          <rect
            x=x
            y=y
            width="4.6"
            height=height
            fill="currentColor"
            fill-opacity=fill_opacity
            stroke="currentColor"
            stroke-opacity=stroke_opacity
          ></rect>
        }
      })
      .collect_view();
    return view! {
      <svg class="md-ws-glyph" viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <path d="M6 36h52" stroke="currentColor" stroke-opacity="0.25"></path>
        {bars}
        <path
          d="M5 9h54"
          stroke="currentColor"
          stroke-opacity="0.2"
          stroke-dasharray="2 3"
        ></path>
      </svg>
    }
    .into_any();
  }
  if kind == "wefax" {
    return view! {
      <svg class="md-ws-glyph" viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <rect
          x="10"
          y="5"
          width="30"
          height="38"
          rx="1"
          stroke="currentColor"
          stroke-opacity="0.55"
        ></rect>
        <path
          d="M14 12h22M14 17h22M14 22h22M14 27h22M14 32h14"
          stroke="currentColor"
          stroke-opacity="0.22"
        ></path>
        <path
          d="M14 33c4-7 7-2 10-6s5 3 8-1"
          stroke="currentColor"
          stroke-opacity="0.55"
        ></path>
        <path
          d="M45 32c2.2-8 4.4-8 6.6 0s4.4 8 6.6 0 4.4-8 6.6 0"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        ></path>
      </svg>
    }
    .into_any();
  }
  if kind == "qfh" {
    return view! {
      <svg class="md-ws-glyph" viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <path d="M32 44V30" stroke="currentColor" stroke-opacity="0.7"></path>
        <path
          d="M18 30c0-12 28-12 28 0s-28 12-28 0"
          stroke="currentColor"
          stroke-width="1.6"
        ></path>
        <path
          d="M24 30V9M40 30V9"
          stroke="currentColor"
          stroke-opacity="0.35"
        ></path>
        <path
          d="M16 9h32M20 5h24"
          stroke="currentColor"
          stroke-opacity="0.55"
        ></path>
        <path
          d="M8 30h48"
          stroke="currentColor"
          stroke-opacity="0.2"
          stroke-dasharray="2 3"
        ></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg class="md-ws-glyph" viewBox="0 0 64 48" fill="none" aria-hidden="true">
      <rect
        x="7"
        y="8"
        width="50"
        height="32"
        rx="1"
        stroke="currentColor"
        stroke-opacity="0.5"
      ></rect>
      <path
        d="M7 16h50M7 24h50M7 32h50"
        stroke="currentColor"
        stroke-opacity="0.16"
      ></path>
      <path
        d="M9 14c6-4 10 3 16 0s10-4 16 0 10 3 16 0"
        stroke="currentColor"
        stroke-opacity="0.5"
      ></path>
      <rect
        x="43"
        y="20"
        width="9"
        height="9"
        fill="currentColor"
        fill-opacity="0.2"
        stroke="currentColor"
        stroke-opacity="0.5"
      ></rect>
      <path
        d="M4 14h3M4 24h3M4 34h3M57 14h3M57 24h3M57 34h3"
        stroke="currentColor"
        stroke-opacity="0.45"
      ></path>
    </svg>
  }
  .into_any()
}
