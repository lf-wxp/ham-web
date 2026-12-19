//! FM 四效应方向示意图：只表达原文所述的方向与关系，不是实测曲线。
//!
//! 0 捕获：绿色强波 + 灰色虚线弱波；1 门限：蓝色 S 曲线 + 约 10 dB 虚线；
//! 2 信噪比改善：三条递增柱；3 预加重 / 去加重：一升一降两条曲线。
//! 坐标轴与曲线都 `aria-hidden`，读数在卡片文字与图注里。

use leptos::prelude::*;

use super::FmKind;

#[component]
pub(super) fn FmGlyph(kind: FmKind) -> impl IntoView {
  match kind {
    FmKind::Capture => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox="0 0 132 46"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          class="md-mdt-fm-strong"
          d="M6 23c5-13 10-13 15 0s10 13 15 0 10-13 15 0 10 13 15 0 10-13 15 0 10 13 15 0 10-13 15 0"
        ></path>
        <path
          class="md-mdt-fm-weak"
          d="M6 23c5-5 10-5 15 0s10 5 15 0 10-5 15 0 10 5 15 0 10-5 15 0 10 5 15 0 10-5 15 0"
        ></path>
      </svg>
    }
    .into_any(),
    FmKind::Threshold => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox="0 0 132 46"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path class="md-mdt-fm-axis" d="M8 40h116M8 40V6"></path>
        <path
          class="md-mdt-fm-curve"
          d="M8 39c18-1 28-2 36-6 8-5 12-13 24-18 12-4 34-5 56-5"
        ></path>
        <path class="md-mdt-fm-dash" d="M54 8v32"></path>
      </svg>
    }
    .into_any(),
    FmKind::Improve => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox="0 0 132 46"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path class="md-mdt-fm-axis" d="M10 40h112"></path>
        <rect class="md-mdt-fm-bar" x="22" y="30" width="18" height="10"></rect>
        <rect class="md-mdt-fm-bar" x="56" y="22" width="18" height="18"></rect>
        <rect class="md-mdt-fm-bar" x="90" y="12" width="18" height="28"></rect>
      </svg>
    }
    .into_any(),
    FmKind::Emphasis => view! {
      <svg
        class="md-mdt-fm-glyph"
        viewBox="0 0 132 46"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path class="md-mdt-fm-axis" d="M8 23h116"></path>
        <path class="md-mdt-fm-pre" d="M8 34c26 0 44-2 60-8s34-10 56-12"></path>
        <path class="md-mdt-fm-de" d="M8 12c26 0 44 2 60 8s34 10 56 12"></path>
      </svg>
    }
    .into_any(),
  }
}
