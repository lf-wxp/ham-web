//! 图例里的一个档位记号：底色 + 左轨填充。与格子共用同一份 `heat_style`。

use leptos::prelude::*;

use super::shared::heat_style;

/// 一个热力档位的视觉记号（装饰，`aria-hidden`）。
#[component]
pub(super) fn HeatSwatch(level: u8) -> impl IntoView {
  view! {
    <span
      class="md-heat-scale-swatch"
      data-lv=level.to_string()
      style=heat_style(level)
      aria-hidden="true"
    ></span>
  }
}
