//! 接收链六站的形态迹线：放大 / 搬移 / 抽样 / 抽取 / 选频与解调 / 输出。
//!
//! 点串与固定块沿用设计板 `pg_dsp.js` 的 `S9.dspStageTrace`，只表示信号形态怎么变，
//! 不是实测波形。按 SVG 自身宽高比重绘（几何在
//! `ham_web_core::page_head_svg::dsp_stage_geometry`）：箭尖 / 条带 / 掩膜 / 方波位数
//! 保持原尺寸，波形按宽度铺开，不再用 `preserveAspectRatio="none"` 横向拉伸。

use ham_web_core::page_head_svg::dsp_stage_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;

#[component]
pub(super) fn StageTrace(index: usize) -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let (width, height) = use_svg_size(glyph);
  let geo = Memo::new(move |_| dsp_stage_geometry(index, width.get(), height.get()));
  let body = match index {
    0 => view! {
      <polyline class="md-dsp-stage-weak" points=move || geo.with(|g| g.weak.clone())></polyline>
      <polyline class="md-dsp-stage-strong" points=move || geo.with(|g| g.strong.clone())></polyline>
      <path class="md-dsp-stage-arrow" d=move || geo.with(|g| g.arrow.clone())></path>
    }
    .into_any(),
    1 => view! {
      <path class="md-dsp-stage-axis" d=move || geo.with(|g| g.axis.clone())></path>
      {move || {
        geo.with(|g| {
          g.bands
            .iter()
            .take(2)
            .map(|band| {
              view! {
                <rect
                  class="md-dsp-stage-band"
                  x=band.x.clone()
                  y=band.y
                  width=band.w
                  height=band.h
                ></rect>
              }
            })
            .collect_view()
        })
      }}
      <path class="md-dsp-stage-arrow" d=move || geo.with(|g| g.arrow.clone())></path>
      {move || {
        geo.with(|g| {
          g.bands
            .iter()
            .skip(2)
            .map(|band| {
              view! {
                <rect
                  class="md-dsp-stage-band"
                  x=band.x.clone()
                  y=band.y
                  width=band.w
                  height=band.h
                ></rect>
              }
            })
            .collect_view()
        })
      }}
    }
    .into_any(),
    2 => view! {
      <polyline class="md-dsp-stage-ghost" points=move || geo.with(|g| g.ghost.clone())></polyline>
      {move || {
        geo.with(|g| {
          g.stems
            .iter()
            .map(|stem| {
              view! {
                <line
                  class="md-dsp-stage-stem"
                  x1=stem.x.clone()
                  y1="38"
                  x2=stem.x.clone()
                  y2=stem.y2.clone()
                ></line>
              }
            })
            .collect_view()
        })
      }}
    }
    .into_any(),
    3 => view! {
      {move || {
        geo.with(|g| {
          g.stems
            .iter()
            .filter(|stem| !stem.keep)
            .map(|stem| {
              view! {
                <line
                  class="md-dsp-stage-stem"
                  x1=stem.x.clone()
                  y1="38"
                  x2=stem.x.clone()
                  y2=stem.y2.clone()
                ></line>
              }
            })
            .collect_view()
        })
      }}
      <path class="md-dsp-stage-mask" d=move || geo.with(|g| g.mask.clone())></path>
      {move || {
        geo.with(|g| {
          g.stems
            .iter()
            .filter(|stem| stem.keep)
            .map(|stem| {
              view! {
                <line
                  class="md-dsp-stage-stem"
                  data-tone="keep"
                  x1=stem.x.clone()
                  y1="38"
                  x2=stem.x.clone()
                  y2=stem.y2.clone()
                ></line>
              }
            })
            .collect_view()
        })
      }}
    }
    .into_any(),
    4 => view! {
      <path class="md-dsp-stage-axis" d=move || geo.with(|g| g.axis.clone())></path>
      <path class="md-dsp-stage-mask" d=move || geo.with(|g| g.mask.clone())></path>
      <path class="md-dsp-stage-bits" d=move || geo.with(|g| g.bits.clone())></path>
    }
    .into_any(),
    5 => view! {
      <polyline class="md-dsp-stage-strong" points=move || geo.with(|g| g.strong.clone())></polyline>
      <path class="md-dsp-stage-arrow" d=move || geo.with(|g| g.arrow.clone())></path>
    }
    .into_any(),
    // `STEP_REFS` / `STEP_DOMAIN_KEYS` 的六元数组在编译期锁住站数；越界宁可不画，也不复用第 6 站图形。
    _ => ().into_any(),
  };

  view! {
    <svg
      class="md-dsp-stage-trace"
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      node_ref=glyph
    >
      {body}
    </svg>
  }
}
