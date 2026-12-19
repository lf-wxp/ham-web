//! 一张链路步骤卡：序号 + 发端 / 收端小字 + 步骤名 + 说明原文。

use ham_web_core::digital_comms::{ChainSide, DIGITAL_STEPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ChainCard(index: usize) -> impl IntoView {
  let (name, desc) = DIGITAL_STEPS[index];
  let side = ChainSide::of_index(index).expect("each chain step belongs to TX or RX");
  let side_key = match side {
    ChainSide::Tx => "knowledge.dcm-chain-tx",
    ChainSide::Rx => "knowledge.dcm-chain-rx",
  };

  view! {
    <article class="md-dcm-chain-card" data-side=side.as_str()>
      <header class="md-dcm-chain-head">
        <span class="md-dcm-chain-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <span class="md-dcm-chain-side">{move || t(side_key)}</span>
      </header>
      <h3 class="md-dcm-chain-name">{move || kt_tracked(name)}</h3>
      <p class="md-dcm-chain-text">{move || kt_tracked(desc)}</p>
    </article>
  }
}
