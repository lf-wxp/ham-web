//! 三格稀有度热度：三根递增竖条，点亮 `meter` 根。
//!
//! 只编码 core 第三列的「极稀有 / 稀有 / 较稀有」强弱，文字档名始终同屏（颜色不是唯一信息）。

use leptos::prelude::*;

/// 三格热度。
#[component]
pub(super) fn RareMeter(#[prop(default = 1u8)] meter: u8) -> impl IntoView {
  let meter = meter.clamp(1, 3);
  view! {
    <span class="md-rare-meter" aria-hidden="true">
      {(1..=3u8)
        .map(|i| {
          let on = if i <= meter { "1" } else { "0" };
          view! { <i data-on=on></i> }
        })
        .collect_view()}
    </span>
  }
}
