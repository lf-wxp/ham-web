//! 应用形态小图：轨迹 + 定位针 / 公告板 + 便签 / 信封 + 地球。
//!
//! 三种图标只表示应用形态，不是报文格式、设备界面或服务入口；装饰图形 `aria-hidden`，
//! 语义由应用名称与原文承担。路径取值沿用设计板 `pg_packet.js` 的 `S9.pktAppGlyph`。

use ham_web_core::packet::PktAppGlyph;
use leptos::prelude::*;

#[component]
pub(super) fn PayloadGlyph(glyph: PktAppGlyph) -> impl IntoView {
  let shapes = match glyph {
    PktAppGlyph::Position => view! {
      <>
        <path
          class="md-pkt-app-line"
          d="M6 44c13-18 22-23 34-15s21 4 34-17"
        ></path>
        <circle class="md-pkt-app-dot" cx="6" cy="44" r="2.6"></circle>
        <circle class="md-pkt-app-dot" cx="40" cy="29" r="2.2"></circle>
        <circle class="md-pkt-app-ring" cx="76" cy="18" r="10"></circle>
        <path
          class="md-pkt-app-pin"
          d="M76 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM76 20v6"
        ></path>
      </>
    }
    .into_any(),
    PktAppGlyph::Board => view! {
      <>
        <rect class="md-pkt-app-line" x="10" y="8" width="76" height="40" rx="4"></rect>
        <path class="md-pkt-app-line" d="M10 18h76"></path>
        <path class="md-pkt-app-line" d="M22 26h24M22 33h18M22 40h24"></path>
        <rect class="md-pkt-app-note" x="58" y="23" width="18" height="14" rx="2"></rect>
        <circle class="md-pkt-app-dot" cx="64" cy="18" r="1.6"></circle>
        <circle class="md-pkt-app-dot" cx="73" cy="18" r="1.6"></circle>
        <path class="md-pkt-app-line" d="M58 30h18M58 34h10"></path>
      </>
    }
    .into_any(),
    PktAppGlyph::Mail => view! {
      <>
        <rect class="md-pkt-app-line" x="8" y="16" width="52" height="30" rx="3"></rect>
        <path class="md-pkt-app-line" d="M8 18l26 18 26-18"></path>
        <circle class="md-pkt-app-ring" cx="74" cy="28" r="14"></circle>
        <path
          class="md-pkt-app-line"
          d="M60 28h28M74 14c6 8 6 20 0 28M74 14c-6 8-6 20 0 28"
        ></path>
      </>
    }
    .into_any(),
  };

  view! {
    <svg class="md-pkt-app-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      {shapes}
    </svg>
  }
}
