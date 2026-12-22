//! Bell 202 的 AFSK 双音示波屏：上 mark、下 space，两行不同周期的正弦波。
//!
//! 波形只示意两种音高（mark 1200 Hz / space 2200 Hz），不是实测频谱；整块装饰
//! `aria-hidden`，标签文本仍可见。

use ham_web_core::packet::PACKET_MODEMS;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn BellScope() -> impl IntoView {
  // 与调制卡标签共用同一组取值，避免屏内标签与卡片标签互相矛盾。
  let mark = translated(PACKET_MODEMS[0].tags[0]);
  let space = translated(PACKET_MODEMS[0].tags[1]);

  view! {
    <div class="md-pkt-afsk" aria-hidden="true">
      <div class="md-pkt-afsk-row">
        <span class="md-pkt-afsk-label md-mono">{mark}</span>
        <svg
          class="md-pkt-afsk-wave"
          viewBox="0 0 300 18"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 9c6.25-9 18.75-9 25 0s18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0"></path>
        </svg>
      </div>
      <div class="md-pkt-afsk-row" data-tone="space">
        <span class="md-pkt-afsk-label md-mono">{space}</span>
        <svg
          class="md-pkt-afsk-wave"
          viewBox="0 0 300 18"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 9c3.4-9 10.2-9 13.6 0s10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0"></path>
        </svg>
      </div>
    </div>
  }
}
