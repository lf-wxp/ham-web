//! 速率档位：300 / 1200 / 9600 baud 三档横排（非线性档位，不是等距刻度）。
//!
//! 三档来自 `PACKET_RATE_LADDER`；容器 `role="list"`、每档 `role="listitem"`，
//! 档位顺序与档位示意注一起表达「非线性」。

use ham_web_core::packet::PACKET_RATE_LADDER;
use leptos::prelude::*;

use super::translated;
use crate::i18n::t;

#[component]
pub(super) fn RateLadder() -> impl IntoView {
  let rungs = PACKET_RATE_LADDER
    .iter()
    .map(|rung| {
      let mode = translated(rung.mode);
      view! {
        <div
          class="md-pkt-rung"
          data-tone=rung.tone.as_str()
          role="listitem"
        >
          <span class="md-pkt-rung-band md-mono">{rung.band}</span>
          <span class="md-pkt-rung-value md-mono">{rung.baud}</span>
          <span class="md-pkt-rung-unit md-mono">"baud"</span>
          <span class="md-pkt-rung-mode">{mode}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-pkt-ladder"
      role="list"
      aria-label=move || t("knowledge.pkt-ladder-aria")
    >
      {rungs}
    </div>
  }
}
