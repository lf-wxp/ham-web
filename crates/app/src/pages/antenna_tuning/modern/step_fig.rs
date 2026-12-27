//! 01 调试流程的步骤小图：168×88 线框，只画本步的关系，不承担读数。
//!
//! 四张小图（扫频找最低点 / 偏低偏长与偏高偏短 / 留余量少量复扫 / SWR 2.0 · 1.5 与带宽）
//! 对读屏 `aria-hidden`，原文与读法在步骤行内；图内文字随界面语言，位置按三语文案长度
//! 留出互不重叠的区域（「少量」在右上、底部「每次后复扫」居中、振子竖线到 y=64 为止）。
//! 未登记的步骤键不画文字（`step_fig_keys` 返回 `None`），不越界取键。

use leptos::prelude::*;

use super::labels::{StepFigKeys, step_fig_keys};
use crate::i18n::t;

#[component]
pub(super) fn AtStepFig(kind: &'static str) -> impl IntoView {
  let body = match step_fig_keys(kind) {
    Some(StepFigKeys::Sweep { find_min, sweep }) => view! {
      <>
        <path d="M14 72H154"></path>
        <path d="M20 25C46 29 66 58 84 68C102 58 122 29 148 25"></path>
        <path class="md-at-fig-dash" d="M84 18V74"></path>
        <circle class="md-at-fig-dot" cx="84" cy="68" r="3"></circle>
        <text class="md-at-fig-text" x="84" y="14" text-anchor="middle">
          {move || t(find_min)}
        </text>
        <text class="md-at-fig-mono" x="14" y="78">
          {move || t(sweep)}
        </text>
      </>
    }
    .into_any(),
    Some(StepFigKeys::Judge {
      resonance,
      low,
      long,
      high,
      short,
    }) => view! {
      <>
        <path d="M84 14V76"></path>
        <path d="M42 44H20M28 38l-8 6 8 6"></path>
        <path d="M126 44H148M140 38l8 6-8 6"></path>
        <text class="md-at-fig-text" x="84" y="24" text-anchor="middle">
          {move || t(resonance)}
        </text>
        <text class="md-at-fig-text" x="20" y="34">
          {move || t(low)}
        </text>
        <text class="md-at-fig-mono" x="20" y="72">
          {move || t(long)}
        </text>
        <text class="md-at-fig-text" x="148" y="34" text-anchor="end">
          {move || t(high)}
        </text>
        <text class="md-at-fig-mono" x="148" y="72" text-anchor="end">
          {move || t(short)}
        </text>
      </>
    }
    .into_any(),
    Some(StepFigKeys::Trim {
      margin,
      small,
      resweep,
    }) => view! {
      <>
        <path d="M92 12V64"></path>
        <path class="md-at-fig-dash" d="M92 22H122V64H92"></path>
        <path class="md-at-fig-dash" d="M60 22V64"></path>
        <text class="md-at-fig-text" x="58" y="18" text-anchor="end">
          {move || t(margin)}
        </text>
        <text class="md-at-fig-mono" x="154" y="16" text-anchor="end">
          {move || t(small)}
        </text>
        <circle cx="134" cy="34" r="4"></circle>
        <path d="M138 38l8 10M130 38l-8 10"></path>
        <text class="md-at-fig-mono" x="84" y="80" text-anchor="middle">
          {move || t(resweep)}
        </text>
      </>
    }
    .into_any(),
    Some(StepFigKeys::Verify { bandwidth }) => view! {
      <>
        <path d="M18 30H150"></path>
        <path d="M18 56H150"></path>
        <text class="md-at-fig-mono" x="18" y="22">
          "SWR 2.0"
        </text>
        <text class="md-at-fig-mono" x="18" y="48">
          "SWR 1.5"
        </text>
        <path class="md-at-fig-good" d="M64 68H108"></path>
        <path class="md-at-fig-good" d="M64 64V72M108 64V72"></path>
        <text class="md-at-fig-text" x="86" y="78" text-anchor="middle">
          {move || t(bandwidth)}
        </text>
      </>
    }
    .into_any(),
    None => ().into_any(),
  };

  view! {
    <svg
      class="md-at-fig"
      viewBox="0 0 168 88"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  }
}
