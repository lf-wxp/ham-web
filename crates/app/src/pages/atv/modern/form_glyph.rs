//! 形态屏示意（装饰）：三张屏共用 160×90 画布，只用 `currentColor`。
//!
//! - motion（ATV）：三帧错位方框 + 向右箭头 + 横向扫描线；
//! - still（SSTV）：扫描线 + 左侧扫描点 + 线上方圆与地平线；
//! - digital（DATV）：9×5 压缩块阵，填充度从左到右递增。
//!
//! 图只表达「运动 / 静止 / 数字」，不表示分辨率、帧率或调制参数；读屏跳过。

use leptos::prelude::*;

/// 生成 DATV 9×5 块阵：左 6 列点亮（第 6 列起留空），点亮列填色随列号递增。
fn digital_blocks() -> Vec<(i32, i32, String, &'static str)> {
  let mut blocks = Vec::with_capacity(45);
  for row in 0..5i32 {
    for col in 0..9i32 {
      let active = col < 6;
      let fill_opacity = if active {
        format!("{:.2}", 0.18 + (col as f32 / 9.0) * 0.5)
      } else {
        "0".to_owned()
      };
      let stroke_opacity = if active { "0.55" } else { "0.16" };
      blocks.push((18 + col * 16, 16 + row * 13, fill_opacity, stroke_opacity));
    }
  }
  blocks
}

#[component]
pub(super) fn FormGlyph(kind: &'static str) -> impl IntoView {
  if kind == "still" {
    return view! {
      <svg class="md-atv-glyph" viewBox="0 0 160 90" fill="none" aria-hidden="true">
        <path
          d="M10 18h140M10 30h140M10 42h140M10 54h140M10 66h140M10 78h140"
          stroke="currentColor"
          stroke-opacity="0.1"
        ></path>
        <path d="M12 46h136v32H12z" fill="currentColor" fill-opacity="0.06"></path>
        <circle cx="56" cy="34" r="11" stroke="currentColor" stroke-opacity="0.7"></circle>
        <path
          d="M12 58c18-9 34-9 52 0s38 9 84 0"
          stroke="currentColor"
          stroke-opacity="0.4"
        ></path>
        <path d="M12 46h136" stroke="currentColor" stroke-width="2"></path>
        <circle cx="15" cy="46" r="2.4" fill="currentColor"></circle>
        <path
          d="M10 8v6M10 8h6M150 82v-6M150 82h-6"
          stroke="currentColor"
          stroke-opacity="0.55"
        ></path>
      </svg>
    }
    .into_any();
  }
  if kind == "digital" {
    let blocks = digital_blocks()
      .into_iter()
      .map(|(x, y, fill_opacity, stroke_opacity)| {
        view! {
          <rect
            x=x
            y=y
            width="14"
            height="11"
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
      <svg class="md-atv-glyph" viewBox="0 0 160 90" fill="none" aria-hidden="true">
        {blocks}
        <path
          d="M10 8v6M10 8h6M150 82v-6M150 82h-6"
          stroke="currentColor"
          stroke-opacity="0.55"
        ></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg class="md-atv-glyph" viewBox="0 0 160 90" fill="none" aria-hidden="true">
      <path
        d="M10 18h140M10 30h140M10 42h140M10 54h140M10 66h140M10 78h140"
        stroke="currentColor"
        stroke-opacity="0.1"
      ></path>
      <rect
        x="22"
        y="30"
        width="32"
        height="32"
        rx="2"
        stroke="currentColor"
        stroke-opacity="0.2"
      ></rect>
      <rect
        x="46"
        y="27"
        width="32"
        height="32"
        rx="2"
        stroke="currentColor"
        stroke-opacity="0.45"
      ></rect>
      <rect
        x="70"
        y="24"
        width="32"
        height="32"
        rx="2"
        stroke="currentColor"
      ></rect>
      <path d="M24 74h62" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
      <path
        d="M80 70l8 4-8 4"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></path>
      <path
        d="M10 8v6M10 8h6M150 82v-6M150 82h-6"
        stroke="currentColor"
        stroke-opacity="0.55"
      ></path>
    </svg>
  }
  .into_any()
}
