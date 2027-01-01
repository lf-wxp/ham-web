//! 四节点邮件链路条（01 面板顶部）：客户端 → 电台 + 调制 → RMS 网关 → 互联网。
//!
//! 节点只从 `WINLINK_CHAIN_META` 取；箭头 `aria-hidden`，只表示方向，不表示每种接入
//! 都必经同一组节点。节点名与摘词经词条映射，`en` 键保持英文小标。

use ham_web_core::winlink::WINLINK_CHAIN_META;
use leptos::prelude::*;

use super::labels::{chain_aria_text, chain_name_text, chain_note_text};

#[component]
pub(super) fn WinlinkChain() -> impl IntoView {
  let total = WINLINK_CHAIN_META.len();
  let nodes = WINLINK_CHAIN_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let key = meta.key;
      let en = meta.en;
      let name = meta.name;
      let note = meta.note;
      let tone = meta.tone;
      let no = format!("{:02}", index + 1);
      let arrow = (index + 1 < total).then(|| {
        view! { <span class="md-wlk-chain-arrow" aria-hidden="true"></span> }
      });
      view! {
        <div class="md-wlk-node" data-key=key data-tone=tone role="listitem">
          <span class="md-wlk-node-no md-mono" aria-hidden="true">{no}</span>
          <span class="md-wlk-node-dot" aria-hidden="true"></span>
          <span class="md-wlk-node-key md-mono">{en}</span>
          <b>{move || chain_name_text(name)}</b>
          <span class="md-wlk-node-note">{move || chain_note_text(note)}</span>
        </div>
        {arrow}
      }
    })
    .collect_view();

  view! {
    <div class="md-wlk-chain" role="list" aria-label=Signal::derive(chain_aria_text)>
      {nodes}
    </div>
  }
}
