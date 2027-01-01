//! 概念卡的迷你字形（96×48）：双轨 / 上行箭头与括号 / 窗口段 / 四根呼叫条。
//!
//! 字形只表达关系（A 上 B 下、上行方向、窗口段端点、多台同时呼叫），
//! `aria-hidden`，不标增益、概率、频率刻度或真实呼号。

use leptos::prelude::*;

#[component]
pub(super) fn DxConceptGlyph(kind: &'static str) -> impl IntoView {
  let body = match kind {
    "split" => view! {
      <path class="md-dx-g-line" d="M6 16h84M6 32h84"></path>
      <path class="md-dx-g-link" d="M44 28V20h24"></path>
      <circle class="md-dx-g-a" cx="68" cy="16" r="3.5"></circle>
      <circle class="md-dx-g-b" cx="44" cy="32" r="3.5"></circle>
      <text class="md-dx-g-text" x="74" y="13">"A"</text>
      <text class="md-dx-g-text" x="30" y="39">"B"</text>
    }
    .into_any(),
    "up" => view! {
      <path class="md-dx-g-line" d="M22 40h52"></path>
      <path class="md-dx-g-line" d="M48 40V10"></path>
      <path class="md-dx-g-accent" d="M42 16l6-6 6 6"></path>
      <path class="md-dx-g-bracket" d="M64 32V18M60 32h8M60 18h8"></path>
    }
    .into_any(),
    "window" => view! {
      <path class="md-dx-g-line" d="M8 24h80"></path>
      <rect class="md-dx-g-fill" x="30" y="19" width="36" height="10" rx="2"></rect>
      <path class="md-dx-g-edge" d="M30 15v18M66 15v18"></path>
    }
    .into_any(),
    _ => view! {
      <path class="md-dx-g-line" d="M8 40h80"></path>
      <rect class="md-dx-g-bar" x="16" y="24" width="9" height="16" rx="2"></rect>
      <rect class="md-dx-g-bar" x="31" y="16" width="9" height="24" rx="2"></rect>
      <rect class="md-dx-g-hit" x="46" y="10" width="9" height="30" rx="2"></rect>
      <rect class="md-dx-g-bar" x="61" y="20" width="9" height="20" rx="2"></rect>
      <rect class="md-dx-g-bar" x="76" y="28" width="9" height="12" rx="2"></rect>
    }
    .into_any(),
  };

  view! {
    <svg
      class="md-dx-glyph-svg"
      viewBox="0 0 96 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  }
}
