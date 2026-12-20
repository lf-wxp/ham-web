//! 接收链六站的形态迹线：放大 / 搬移 / 抽样 / 抽取 / 选频与解调 / 输出。
//!
//! 点串来自 `ham_web_core::dsp_basics::glyph`；固定路径与块沿用设计板
//! `pg_dsp.js` 的 `S9.dspStageTrace`，只表示信号形态怎么变，不是实测波形。

use ham_web_core::dsp_basics::glyph::{
  STAGE1_STRONG, STAGE1_WEAK, STAGE3_STEMS, STAGE3_WAVE, STAGE4_DENSE, STAGE4_SPARSE, STAGE6_WAVE,
};
use leptos::prelude::*;

#[component]
pub(super) fn StageTrace(index: usize) -> impl IntoView {
  let body = match index {
    0 => view! {
      <polyline class="md-dsp-stage-weak" points=STAGE1_WEAK.as_str()></polyline>
      <polyline class="md-dsp-stage-strong" points=STAGE1_STRONG.as_str()></polyline>
      <path class="md-dsp-stage-arrow" d="M66 30V14m-4 4l4-4 4 4"></path>
    }
    .into_any(),
    1 => view! {
      <path class="md-dsp-stage-axis" d="M6 38h120"></path>
      <rect class="md-dsp-stage-band" x="18" y="14" width="9" height="24"></rect>
      <rect class="md-dsp-stage-band" x="34" y="20" width="7" height="18"></rect>
      <path class="md-dsp-stage-arrow" d="M48 26h18m-4-4l4 4-4 4"></path>
      <rect class="md-dsp-stage-band" x="76" y="26" width="8" height="12"></rect>
      <rect class="md-dsp-stage-band" x="92" y="29" width="6" height="9"></rect>
    }
    .into_any(),
    2 => {
      let stems = STAGE3_STEMS
        .iter()
        .map(|stem| {
          view! {
            <line
              class="md-dsp-stage-stem"
              x1=stem.x.to_string()
              y1="38"
              x2=stem.x.to_string()
              y2=stem.y.clone()
            ></line>
          }
        })
        .collect_view();
      view! {
        <polyline class="md-dsp-stage-ghost" points=STAGE3_WAVE.as_str()></polyline>
        {stems}
      }
      .into_any()
    }
    3 => {
      let dense = STAGE4_DENSE
        .iter()
        .map(|stem| {
          view! {
            <line
              class="md-dsp-stage-stem"
              x1=stem.x.to_string()
              y1="38"
              x2=stem.x.to_string()
              y2=stem.y.clone()
            ></line>
          }
        })
        .collect_view();
      let sparse = STAGE4_SPARSE
        .iter()
        .map(|stem| {
          view! {
            <line
              class="md-dsp-stage-stem"
              data-tone="keep"
              x1=stem.x.to_string()
              y1="38"
              x2=stem.x.to_string()
              y2=stem.y.clone()
            ></line>
          }
        })
        .collect_view();
      view! {
        {dense}
        <path class="md-dsp-stage-mask" d="M64 8v32M74 12v24"></path>
        {sparse}
      }
      .into_any()
    }
    4 => view! {
      <path class="md-dsp-stage-axis" d="M6 38h120"></path>
      <path
        class="md-dsp-stage-mask"
        d="M6 30h34c8 0 10 2 13 7s6 5 12 5h61"
      ></path>
      <path class="md-dsp-stage-bits" d="M70 30v-8h8v8h8v-8h8v8h8"></path>
    }
    .into_any(),
    5 => view! {
      <polyline class="md-dsp-stage-strong" points=STAGE6_WAVE.as_str()></polyline>
      <path class="md-dsp-stage-arrow" d="M116 22h10m-4-4l4 4-4 4"></path>
    }
    .into_any(),
    // `STEP_REFS` / `STEP_DOMAIN_KEYS` 的六元数组在编译期锁住站数；越界宁可不画，也不复用第 6 站图形。
    _ => ().into_any(),
  };

  view! {
    <svg
      class="md-dsp-stage-trace"
      viewBox="0 0 132 44"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {body}
    </svg>
  }
}
