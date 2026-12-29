//! 双链仪一站：站形符号 + 站名 + 可选的 C 编号角标（`aria-hidden`）。
//!
//! 站名经映射表走三语词条；`kind` / `concept` / `dashed` 来自 `TRX_RX_NODES` /
//! `TRX_TX_NODES` 元数据（与页面顺序一一对应）。

use ham_web_core::transceiver::{TRX_RX_NODES, TRX_TX_NODES};
use leptos::prelude::*;

use super::glyph::TrxGlyph;
use super::labels::node_label_key;
use crate::i18n::t;

#[component]
pub(super) fn TrxRigNodeView(lane: &'static str, index: usize) -> impl IntoView {
  let node = if lane == "rx" {
    TRX_RX_NODES[index]
  } else {
    TRX_TX_NODES[index]
  };
  let kind = node.kind;
  let label_key = node_label_key(node.label);
  let concept = node.concept;
  let dashed = node.dashed.then_some("1");

  view! {
    <span class="md-trx-node" data-kind=kind data-dashed=dashed data-concept=concept>
      <TrxGlyph kind=kind />
      <em>{move || t(label_key)}</em>
      {concept.map(|no| view! { <b class="md-mono" aria-hidden="true">{no}</b> })}
    </span>
  }
}
