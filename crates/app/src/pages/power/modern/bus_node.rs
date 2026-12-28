//! 母线台单线图的一个节点：编号 / 名称 / 读数 / 注记。
//!
//! 读数与注记只从要点第 1–2 条摘词；节点不自带交互，也不画线径、电流或压降。

use ham_web_core::power::POWER_BUS_NODES;
use leptos::prelude::*;

use super::labels::{node_name_key, node_note_key, node_value_key};
use crate::i18n::t;

#[component]
pub(super) fn PwBusNode(index: usize) -> impl IntoView {
  let node = POWER_BUS_NODES[index];
  let key = node.key;
  let no = node.no;
  let name_key = node_name_key(key);
  let value_key = node_value_key(key);
  let note_key = node_note_key(key);

  view! {
    <div class="md-pw-snode" data-key=key>
      <span class="md-pw-snode-no md-mono">{no}</span>
      <span class="md-pw-snode-name">{move || t(name_key)}</span>
      <b class="md-pw-snode-value md-mono">{move || t(value_key)}</b>
      <span class="md-pw-snode-note">{move || t(note_key)}</span>
    </div>
  }
}
