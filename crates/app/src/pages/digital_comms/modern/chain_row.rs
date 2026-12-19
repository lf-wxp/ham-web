//! 链路一侧（发端 4 卡 / 收端 2 卡）：竖排 TX / RX 标签 + 该侧步骤卡。

use ham_web_core::digital_comms::ChainSide;
use leptos::prelude::*;

use super::chain_card::ChainCard;

#[component]
pub(super) fn ChainRow(side: ChainSide) -> impl IntoView {
  let label = match side {
    ChainSide::Tx => "TX",
    ChainSide::Rx => "RX",
  };
  let cards = side
    .rows()
    .iter()
    .map(|&index| view! { <ChainCard index=index /> })
    .collect_view();

  view! {
    <div class="md-dcm-chain-row" data-side=side.as_str()>
      <span class="md-dcm-chain-row-label md-mono">{label}</span>
      {cards}
    </div>
  }
}
