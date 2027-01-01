//! 介质条（02 面板）：HF / VHF-UHF / 网络三张介质卡 + 脚注。
//!
//! 只列 `WINLINK_TRANSPORT_META` 里原文明确写到的介质；ARDOP 与 PACTOR 1–3 未注明，
//! 脚注写明不强行归类。分组标题用 `aria-labelledby` 指向可见抬头。

use ham_web_core::winlink::WINLINK_TRANSPORT_META;
use leptos::prelude::*;

use super::labels::transport_label_text;
use crate::i18n::t;

#[component]
pub(super) fn WinlinkTransport() -> impl IntoView {
  let cards = WINLINK_TRANSPORT_META
    .iter()
    .map(|meta| {
      let key = meta.key;
      let label = meta.label;
      let tone = meta.tone;
      let items = meta.items.join(" · ");
      view! {
        <div class="md-wlk-tport" data-key=key data-tone=tone>
          <span class="md-wlk-tport-label md-mono">{move || transport_label_text(label)}</span>
          <p>{items}</p>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-wlk-transport" role="group" aria-labelledby="md-wlk-transport-title">
      <div class="md-wlk-tport-head">
        <span id="md-wlk-transport-title" class="md-mono">
          {move || t("knowledge.wlk-transport-head")}
        </span>
        <span class="md-mono">{move || t("knowledge.wlk-transport-aside")}</span>
      </div>
      <div class="md-wlk-tport-grid">{cards}</div>
      <p class="md-wlk-tport-note">{move || t("knowledge.wlk-transport-note")}</p>
    </div>
  }
}
