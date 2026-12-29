//! 功放链路：低功率 RF 输入 → 末级 PA（C1）→ 天线（负载）。
//!
//! 三站来自 `PA_CHAIN_NODES`（呈现派生）；站名与副名走三语词条，末级 PA 挂 C1 角标
//! （增益是末级的属性，不画成独立一站）。只表达位置：不标频率、增益、瓦数或阻抗；
//! 站形符号按 `viewBox` 比例锁盒（`aria-hidden`）。

use ham_web_core::amplifier::PA_CHAIN_NODES;
use leptos::prelude::*;

use super::glyph::AmpGlyph;
use super::labels::{node_label_key, node_sub_key};
use crate::i18n::t;

#[component]
pub(super) fn AmpChain(#[prop(optional)] mini: bool) -> impl IntoView {
  let nodes = (0..PA_CHAIN_NODES.len())
    .map(|index| {
      let node = PA_CHAIN_NODES[index];
      let tone = node.tone;
      let label_key = node_label_key(node.label);
      let badge = match node.concept {
        Some(no) => view! { <b aria-hidden="true">{no}</b> }.into_any(),
        None => {
          let sub_key = node_sub_key(node.sub);
          view! { {move || t(sub_key)} }.into_any()
        }
      };
      let arrow =
        (index > 0).then(|| view! { <span class="md-amp-chain-arrow" aria-hidden="true"></span> });
      view! {
        <>
          {arrow}
          <span class="md-amp-chain-node" data-tone=tone role="listitem">
            <AmpGlyph kind=node.kind />
            <em>{move || t(label_key)}</em>
            <i class="md-mono">{badge}</i>
          </span>
        </>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-amp-chain"
      data-mini=mini.then_some("1")
      role="list"
      aria-label=move || t("knowledge.amp-chain-aria")
    >
      {nodes}
    </div>
  }
}
