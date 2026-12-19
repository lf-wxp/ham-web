//! 检波动作图标：包络 / 乘积 / 鉴频 / 相干只表达动作，不是电路图。
//!
//! 四个图标共用 36×36 视框；线条、坐标轴与箭头分别用局部类
//! `md-mdt-ico-line` / `md-mdt-ico-axis` / `md-mdt-ico-arrow`，读屏跳过。

use leptos::prelude::*;

use super::DemodKind;

impl DemodKind {
  pub(super) fn as_str(self) -> &'static str {
    match self {
      Self::Envelope => "envelope",
      Self::Product => "product",
      Self::Discriminator => "discriminator",
      Self::Coherent => "coherent",
    }
  }
}

#[component]
pub(super) fn DemodIcon(kind: DemodKind) -> impl IntoView {
  match kind {
    DemodKind::Envelope => view! {
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M4 22c4-9 8-9 12 0s8 8 12 0"
          class="md-mdt-ico-line"
        ></path>
        <path d="M4 29h28" class="md-mdt-ico-axis"></path>
        <path d="M18 6v10m-4-4l4 4 4-4" class="md-mdt-ico-arrow"></path>
      </svg>
    }
    .into_any(),
    DemodKind::Product => view! {
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="10" class="md-mdt-ico-line"></circle>
        <path
          d="M13 13l10 10M23 13L13 23"
          class="md-mdt-ico-line"
        ></path>
        <path
          d="M6 30c3-4 6-4 9 0s6 4 9 0"
          class="md-mdt-ico-arrow"
        ></path>
      </svg>
    }
    .into_any(),
    DemodKind::Discriminator => view! {
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M4 18h28M18 4v28" class="md-mdt-ico-axis"></path>
        <path
          d="M6 27c8 0 8-18 16-18s8 18 14 18"
          class="md-mdt-ico-line"
        ></path>
      </svg>
    }
    .into_any(),
    DemodKind::Coherent => view! {
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M18 6a12 12 0 1 1-8.5 3.5"
          class="md-mdt-ico-line"
        ></path>
        <path d="M9 4v6h6" class="md-mdt-ico-arrow"></path>
        <path d="M14 14l8 8M22 14l-8 8" class="md-mdt-ico-line"></path>
      </svg>
    }
    .into_any(),
  }
}
