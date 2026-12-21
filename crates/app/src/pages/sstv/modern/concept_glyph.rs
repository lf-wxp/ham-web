//! 概念图示（装饰）：四种卡共用 120×64 画布，只用 `currentColor`。
//!
//! - frame（整帧）：4:3 框 + 横向扫描线 + 扫描线与扫描点 + 左侧同步刻度；
//! - tone（频率调制）：基线与三段频率逐渐升高的波形；
//! - sync（同步脉冲）：方波列与上下参考线；
//! - vis（VIS 位格）：8 个位格（部分填充）+ 左侧前导刻度。
//!
//! 图只表达概念形态，不表示真实频率、比特值或帧结构；读屏跳过。

use leptos::prelude::*;

/// VIS 位格的点亮序列（装饰，不表示任何真实比特值）。
const VIS_BITS: [bool; 8] = [true, false, true, true, false, true, false, true];

#[component]
pub(super) fn ConceptGlyph(kind: &'static str) -> impl IntoView {
  if kind == "tone" {
    return view! {
      <svg class="md-sv-glyph" viewBox="0 0 120 64" fill="none" aria-hidden="true">
        <path
          d="M6 32h108"
          stroke="currentColor"
          stroke-opacity="0.16"
          stroke-dasharray="2 3"
        ></path>
        <path
          d="M8 32c4-12 8-12 12 0s8 12 12 0 8-12 12 0"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        ></path>
        <path
          d="M50 32c3-12 6-12 9 0s6 12 9 0 6-12 9 0 6 12 9 0"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        ></path>
        <path
          d="M90 32c1.6-12 3.2-12 4.8 0s3.2 12 4.8 0 3.2-12 4.8 0 3.2 12 4.8 0 3.2-12 4.8 0 3.2 12 4.8 0"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        ></path>
        <path d="M8 52h104" stroke="currentColor" stroke-opacity="0.35"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "sync" {
    return view! {
      <svg class="md-sv-glyph" viewBox="0 0 120 64" fill="none" aria-hidden="true">
        <path d="M8 48h104" stroke="currentColor" stroke-opacity="0.16"></path>
        <path
          d="M8 48V22h16v26h16V22h16v26h16V22h16v26h20"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linejoin="round"
        ></path>
        <path
          d="M8 56h104"
          stroke="currentColor"
          stroke-opacity="0.3"
          stroke-dasharray="2 3"
        ></path>
      </svg>
    }
    .into_any();
  }
  if kind == "vis" {
    let cells = VIS_BITS
      .iter()
      .enumerate()
      .map(|(index, &bit)| {
        let x = 22 + index * 11;
        let fill_opacity = if bit { "0.55" } else { "0" };
        let stroke_opacity = if bit { "0.75" } else { "0.35" };
        view! {
          <rect
            x=x
            y="20"
            width="9"
            height="24"
            rx="1"
            fill="currentColor"
            fill-opacity=fill_opacity
            stroke="currentColor"
            stroke-opacity=stroke_opacity
          ></rect>
        }
      })
      .collect_view();
    return view! {
      <svg class="md-sv-glyph" viewBox="0 0 120 64" fill="none" aria-hidden="true">
        <path d="M8 24h8M8 40h8" stroke="currentColor" stroke-opacity="0.55"></path>
        {cells}
        <path d="M20 50h92" stroke="currentColor" stroke-opacity="0.25"></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg class="md-sv-glyph" viewBox="0 0 120 64" fill="none" aria-hidden="true">
      <rect
        x="24"
        y="8"
        width="72"
        height="48"
        stroke="currentColor"
        stroke-opacity="0.5"
      ></rect>
      <path
        d="M24 16h72M24 24h72M24 32h72M24 40h72M24 48h72"
        stroke="currentColor"
        stroke-opacity="0.14"
      ></path>
      <path d="M24 30h72" stroke="currentColor" stroke-width="2"></path>
      <circle cx="27" cy="30" r="2.2" fill="currentColor"></circle>
      <path
        d="M18 12h4M18 28h4M18 44h4M18 52h4"
        stroke="currentColor"
        stroke-opacity="0.5"
      ></path>
    </svg>
  }
  .into_any()
}
