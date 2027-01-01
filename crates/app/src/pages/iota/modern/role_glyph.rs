//! 角色微图（54px 线稿）：激活者是岛上竖天线 + 海面，追逐者是记录本 + 向右信号弧。
//!
//! 两枚图只是形态示意，`aria-hidden`，不表示功率、距离或成绩。

use leptos::prelude::*;

#[component]
pub(super) fn IotaRoleGlyph(kind: &'static str) -> impl IntoView {
  if kind == "activator" {
    view! {
      <svg
        class="md-iota-role-glyph"
        viewBox="0 0 72 72"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M8 57c7-4 13-4 20 0s13 4 20 0 13-4 20 0" stroke-opacity=".34"></path>
        <path d="M26 52c2-8 7-12 13-12s11 4 13 12" stroke-opacity=".7"></path>
        <path d="M39 42V18"></path>
        <path d="M31 24l8-8 8 8"></path>
        <path d="M33 33h12"></path>
        <circle cx="39" cy="42" r="2.2" fill="currentColor" stroke="none"></circle>
        <path d="M15 64h42" stroke-opacity=".34"></path>
      </svg>
    }
    .into_any()
  } else {
    view! {
      <svg
        class="md-iota-role-glyph"
        viewBox="0 0 72 72"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="15" y="19" width="42" height="34" rx="2"></rect>
        <path d="M15 29h42" stroke-opacity=".55"></path>
        <path d="M22 37h12M22 45h20"></path>
        <path d="M48 37c3 0 6 2 6 6M48 31c6 0 11 5 11 11" stroke-opacity=".8"></path>
        <circle cx="48" cy="37" r="1.6" fill="currentColor" stroke="none"></circle>
        <path d="M24 60h24" stroke-opacity=".34"></path>
      </svg>
    }
    .into_any()
  }
}
