//! 装台四件的线稿字形（装饰）：30×24 画布，只用 `currentColor`，读屏跳过。
//!
//! - `rig`：收发信机（机身 + 旋钮 + 面板线 + 天线座）；
//! - `kit`：电路板（板框 + 元件 + 引脚）；
//! - `antenna`：垂直天线（桅杆 + 地网 + 振子）；
//! - `power`：电池（壳体 + 极柱 + 电量格）。
//!
//! 图只表达四种物件形态，不表示频率、功率、增益或续航。

use leptos::prelude::*;

#[component]
pub(super) fn QrpRigGlyph(kind: &'static str) -> impl IntoView {
  if kind == "rig" {
    return view! {
      <svg class="md-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <path d="M3 16h24v5H3z" stroke="currentColor" stroke-opacity=".5"></path>
        <path d="M7 8h16v8H7z" stroke="currentColor" stroke-width="1.4"></path>
        <circle cx="12" cy="12" r="2.2" stroke="currentColor"></circle>
        <path d="M17 10h4M17 13h4" stroke="currentColor" stroke-opacity=".55"></path>
        <path d="M23 8V4h3" stroke="currentColor" stroke-opacity=".55"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "kit" {
    return view! {
      <svg class="md-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <path d="M4 5h22v14H4z" stroke="currentColor" stroke-opacity=".5"></path>
        <path d="M9 9h5v5H9zM19 9h4M19 12h4M19 15h2" stroke="currentColor"></path>
        <path d="M7 19v2M12 19v2M17 19v2M22 19v2" stroke="currentColor" stroke-opacity=".4"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "antenna" {
    return view! {
      <svg class="md-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
        <path d="M15 22V6" stroke="currentColor" stroke-width="1.5"></path>
        <path d="M9 22h12" stroke="currentColor" stroke-opacity=".5"></path>
        <circle cx="15" cy="4" r="2" fill="currentColor"></circle>
        <path d="M9 10 15 7l6 3M8 15l7-4 7 4" stroke="currentColor" stroke-opacity=".5"></path>
      </svg>
    }
    .into_any();
  }
  view! {
    <svg class="md-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M6 6h16v12H6z" stroke="currentColor" stroke-width="1.4"></path>
      <path d="M22 9h2v6h-2" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M9 9v6M13 9v6M17 9v6" stroke="currentColor" stroke-opacity=".4"></path>
      <path d="M8 22h12" stroke="currentColor" stroke-opacity=".35"></path>
    </svg>
  }
  .into_any()
}
