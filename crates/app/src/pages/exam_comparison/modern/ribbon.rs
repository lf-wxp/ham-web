//! 页头右侧的三旗序位刻度：CN / US / UK 三根条落在同一条基线上。
//! 它只是「三套体系」的装饰记号，不代表等级等价，读屏跳过（`aria-hidden`）。

use leptos::prelude::*;

use super::SYSTEM_META;

#[component]
pub(super) fn TierRibbon() -> impl IntoView {
  view! {
    <span class="md-ec-ribbon" aria-hidden="true">
      {SYSTEM_META
        .iter()
        .map(|meta| view! { <i data-code=meta.code></i> })
        .collect_view()}
    </span>
  }
}
