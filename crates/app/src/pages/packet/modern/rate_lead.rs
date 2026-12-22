//! 07 速率导语：序号 + 名称 / 原文 + 两枚速率 chip（左 3px 橙轨、橙底洗底）。
//!
//! 名称与说明取自 `PACKET_CONCEPTS[PACKET_RATE_LEAD.concept]`，chip 来自
//! `PACKET_RATE_LEAD.chips`；序号装饰（`aria-hidden`）。

use ham_web_core::packet::{PACKET_CONCEPTS, PACKET_RATE_LEAD};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn RateLead() -> impl IntoView {
  let (name, text) = PACKET_CONCEPTS[PACKET_RATE_LEAD.concept];
  let no = format_ordinal(PACKET_RATE_LEAD.concept);
  let chips = PACKET_RATE_LEAD
    .chips
    .iter()
    .map(|chip| {
      let chip = translated(chip);
      view! { <span class="md-pkt-chip md-mono">{chip}</span> }
    })
    .collect_view();

  view! {
    <div class="md-pkt-rate-lead">
      <span class="md-pkt-rate-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-pkt-rate-body">
        <h3 class="md-pkt-rate-name">{translated(name)}</h3>
        <p class="md-pkt-rate-text">{translated(text)}</p>
      </div>
      <div class="md-pkt-rate-chips">{chips}</div>
    </div>
  }
}
