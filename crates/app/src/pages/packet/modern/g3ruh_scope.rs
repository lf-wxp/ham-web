//! G3RUH 的直接 FSK 流程屏：DATA → 直接 FSK → 电台 9600 接口 + 32px 方波。
//!
//! 方波只示意「数据直接进 9600 接口、不经音频 AFSK」的形态，不是实测波形；
//! 整块装饰 `aria-hidden`，流程标签文本仍可见。

use ham_web_core::packet::{PACKET_MODEMS, PKT_G3RUH_RADIO_LABEL};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn G3ruhScope() -> impl IntoView {
  // 「直接 FSK」同时是 G3RUH 的角色词与流程中段，共用同一条派生词。
  let direct = translated(PACKET_MODEMS[1].role);
  let radio = translated(PKT_G3RUH_RADIO_LABEL);

  view! {
    <div class="md-pkt-direct" aria-hidden="true">
      <div class="md-pkt-direct-flow">
        <span class="md-pkt-direct-box md-mono">"DATA"</span>
        <i class="md-pkt-direct-arrow"></i>
        <span class="md-pkt-direct-box">{direct}</span>
        <i class="md-pkt-direct-arrow"></i>
        <span class="md-pkt-direct-box">{radio}</span>
      </div>
      <svg
        class="md-pkt-direct-wave"
        viewBox="0 0 300 34"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 28h18V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24"></path>
      </svg>
    </div>
  }
}
