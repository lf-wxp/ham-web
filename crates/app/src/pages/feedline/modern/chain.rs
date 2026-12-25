//! 02 顶部的典型匹配链路：5 个节点 + 两条注脚 + 读图注。
//!
//! 链路只标出 ATU 与巴伦的位置；实际安装顺序随设备而定。

use leptos::prelude::*;

use super::{CHAIN, CHAIN_NOTES};
use crate::i18n::t;

#[component]
pub(super) fn FlChain() -> impl IntoView {
  let mut nodes: Vec<AnyView> = Vec::with_capacity(CHAIN.len() * 2);
  for (index, &(no, name_key, sub, tone)) in CHAIN.iter().enumerate() {
    if index > 0 {
      nodes.push(view! { <span class="md-fl-chain-link" aria-hidden="true"></span> }.into_any());
    }
    nodes.push(
      view! {
        <div class="md-fl-chain-node" data-tone=tone role="listitem">
          <span class="md-fl-chain-no md-mono">{no}</span>
          <b>{move || t(name_key)}</b>
          <i class="md-mono">{sub}</i>
        </div>
      }
      .into_any(),
    );
  }

  let notes = CHAIN_NOTES
    .iter()
    .map(|&(label_key, text_key, tone)| {
      view! {
        <span data-tone=tone>
          <b>{move || t(label_key)}</b>
          {move || t(text_key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-fl-chain"
      role="list"
      aria-label=move || t("knowledge.fl-chain-aria")
    >
      {nodes}
    </div>
    <div class="md-fl-chain-notes">{notes}</div>
    <p class="md-fl-chain-note">{move || t("knowledge.fl-chain-note")}</p>
  }
}
