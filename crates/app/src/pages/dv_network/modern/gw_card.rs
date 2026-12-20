//! 一张模拟中继联网卡：序号 + 网关名 + 类型徽标；说明原文 + 身份 chips（压到卡底）。
//!
//! 名称 / 类型 / 说明来自 `ANALOG_LINKS[index]`（经知识库词典）；身份 chips 取自各自的
//! 说明（节点身份 / 接入方式 / 底座），不是链接，也不表示在线状态。

use ham_web_core::dv_network::ANALOG_LINKS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::GATEWAY_META;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn GwCard(index: usize) -> impl IntoView {
  let (name, kind, desc) = ANALOG_LINKS[index];
  let meta = &GATEWAY_META[index];
  let no = format_ordinal(index);
  let chips = meta
    .node_keys
    .iter()
    .map(|&key| view! { <span class="md-dvn-chip">{move || t(key)}</span> })
    .collect_view();

  view! {
    <article class="md-dvn-gw" data-gw=meta.key>
      <div class="md-dvn-gw-top">
        <span class="md-dvn-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-dvn-gw-name">{move || kt_tracked(name)}</h3>
        <span class="md-dvn-kind" data-tone=meta.kind_tone>
          {move || kt_tracked(kind)}
        </span>
      </div>
      <p class="md-dvn-gw-desc">{move || kt_tracked(desc)}</p>
      <div class="md-dvn-gw-foot">
        <span class="md-dvn-field-label">{move || t(meta.node_label_key)}</span>
        {chips}
      </div>
    </article>
  }
}
