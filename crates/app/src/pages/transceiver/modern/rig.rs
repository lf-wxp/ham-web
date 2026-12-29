//! 双链仪：接收链 5 站 + 发射链 4 站 + 右侧共用的天线竖栏。
//!
//! 站点来自 `TRX_RX_NODES` / `TRX_TX_NODES`（呈现派生），站名与链名走三语词条；
//! 图形部分（站与天线）连同可见文字一起挂在 `role="group"` 的语义名下，注记留在卡片内。
//! 只画链路位置，不标频率、增益与功率。

use ham_web_core::transceiver::{TRX_RX_NODES, TRX_TX_NODES};
use leptos::prelude::*;

use super::glyph::TrxGlyph;
use super::labels::{rig_aria_text, rig_count_text};
use super::rig_node::TrxRigNodeView;
use crate::i18n::t;

#[component]
pub(super) fn TrxRig() -> impl IntoView {
  let rx = (0..TRX_RX_NODES.len())
    .map(|index| view! { <TrxRigNodeView lane="rx" index=index /> })
    .collect_view();
  let tx = (0..TRX_TX_NODES.len())
    .map(|index| view! { <TrxRigNodeView lane="tx" index=index /> })
    .collect_view();

  view! {
    <div class="md-trx-rig" role="group" aria-label=rig_aria_text>
      <div class="md-trx-rig-head">
        <span>{move || t("knowledge.trx-rig-title")}</span>
        <span class="md-mono">{move || rig_count_text()}</span>
      </div>
      <div class="md-trx-rig-body">
        <div class="md-trx-rig-lane" data-lane="rx">
          <span class="md-trx-rig-tag">
            <b class="md-mono">"RX"</b>
            {move || t("knowledge.dcm-chain-rx")}
          </span>
          <div class="md-trx-rig-nodes">{rx}</div>
        </div>
        <div class="md-trx-rig-lane" data-lane="tx">
          <span class="md-trx-rig-tag">
            <b class="md-mono">"TX"</b>
            {move || t("knowledge.dcm-chain-tx")}
          </span>
          <div class="md-trx-rig-nodes">{tx}</div>
        </div>
        <div class="md-trx-rig-antenna">
          <TrxGlyph kind="antenna" />
          <em>{move || t("log.antenna")}</em>
          <i>{move || t("knowledge.trx-rig-shared")}</i>
        </div>
      </div>
      <p class="md-trx-rig-note">{move || t("knowledge.trx-rig-note")}</p>
    </div>
  }
}
