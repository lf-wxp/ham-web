//! 分发单上的邮票字形（装饰）：信封 + 两道发射弧 + `RMS`，`aria-hidden`，读屏跳过。
//!
//! 只表达「邮件经无线电」的意象，不表示频点、功率、网关数量或投递状态。

use leptos::prelude::*;

#[component]
pub(super) fn WinlinkStamp() -> impl IntoView {
  view! {
    <div class="md-wlk-stamp" aria-hidden="true">
      <svg class="md-wlk-stamp-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="7" y="18" width="38" height="27" rx="2" stroke="currentColor" stroke-width="1.4"></rect>
        <path d="M7 20l19 14 19-14" stroke="currentColor" stroke-width="1.2" stroke-opacity=".7"></path>
        <path
          d="M50 14c4 3 6 7 6 12M53 9c6 4 9 10 9 17"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-opacity=".45"
        ></path>
        <circle cx="58" cy="27" r="1.6" fill="currentColor"></circle>
      </svg>
      <span class="md-mono">"RMS"</span>
    </div>
  }
}
