//! 报告链的一张链路卡：序号 + 角色词 + 英文小标 / 名称 / 原文整句 / 交接读数。
//!
//! 名称与说明取自 `APRS_CONCEPTS[node.concept]`（经知识库词典）；角色、英文小标、
//! 身份色与交接读数来自 `APR_CHAIN[index]`（呈现派生）。序号装饰（`aria-hidden`），
//! 名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::aprs::{APR_CHAIN, APRS_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn ChainNode(index: usize) -> impl IntoView {
  let node = APR_CHAIN[index];
  let (name, text) = APRS_CONCEPTS[node.concept];
  let role = node.role;
  let no = format_ordinal(index + 1);
  let label_id = format!("md-apr-node-{}", index + 1);
  let labelled_by = label_id.clone();

  view! {
    <article
      class="md-apr-node"
      data-role=role.as_str()
      data-tone=node.tone.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-apr-node-head">
        <span class="md-apr-node-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-apr-node-role">{translated(role.label())}</span>
        <span class="md-apr-node-en md-mono">{node.en}</span>
      </header>
      <h3 class="md-apr-node-name" id=label_id>{translated(name)}</h3>
      <p class="md-apr-node-text">{translated(text)}</p>
      <span class="md-apr-node-handoff md-mono">{translated(node.handoff)}</span>
    </article>
  }
}
