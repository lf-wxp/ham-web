//! 监看迹线（装饰）：FSK 双音方波与 PSK 相移正弦只表示形态，不表示实测频谱。
//!
//! 读屏跳过（`aria-hidden`）；语义由左侧通道名与右侧读数承担。

use leptos::prelude::*;

/// 两条通道的迹线形态。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum TraceKind {
  /// RTTY：两个音高之间切换的方波。
  Fsk,
  /// PSK31：相位翻转的正弦。
  Bpsk,
}

#[component]
pub(super) fn MonitorTrace(kind: TraceKind) -> impl IntoView {
  match kind {
    TraceKind::Fsk => view! {
      <svg viewBox="0 0 120 28" fill="none" aria-hidden="true">
        <path
          d="M0 8h120M0 20h120"
          stroke="currentColor"
          stroke-opacity=".18"
          stroke-dasharray="2 3"
        ></path>
        <path
          d="M0 20h12V8h12v12h12V8h12v12h12V8h12v12h12V8h12v12h12V8h12"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        ></path>
      </svg>
    }
    .into_any(),
    // 在 x=60 重新指定控制点，反转过零斜率；沿用平滑指令 s 会保持同相。
    TraceKind::Bpsk => view! {
      <svg viewBox="0 0 120 28" fill="none" aria-hidden="true">
        <path
          d="M0 14h120"
          stroke="currentColor"
          stroke-opacity=".18"
          stroke-dasharray="2 3"
        ></path>
        <path
          d="M0 14c5-9 10-9 15 0s10 9 15 0 10-9 15 0 10 9 15 0c5 9 10 9 15 0s10-9 15 0 10 9 15 0 10-9 15 0"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        ></path>
        <path
          d="M60 2v24"
          stroke="currentColor"
          stroke-opacity=".35"
          stroke-dasharray="2 3"
        ></path>
      </svg>
    }
    .into_any(),
  }
}
