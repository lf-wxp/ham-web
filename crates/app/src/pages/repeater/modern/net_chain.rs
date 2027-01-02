//! 数字族的 4 跳链路：电台 → 数字中继 / 热点 → 互联网网关 → 远端台站，
//! 连接标 `RF` / `IP`，载荷行写 `数字语音 · 协议要匹配`。
//!
//! 链路只表相对位置，不是真实拓扑；`≤720` 连接线隐藏、跳上标出 RF / IP。

use ham_web_core::repeater::{DIGITAL_CHAIN, DIGITAL_CHAIN_PAYLOAD};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RptNetChain() -> impl IntoView {
  let hops = DIGITAL_CHAIN
    .iter()
    .enumerate()
    .map(|(index, &(name, link))| {
      let connector = (index > 0).then(|| {
        view! {
          <span class="md-rpt-con" aria-hidden="true">
            <em class="md-mono">{link}</em>
            <i></i>
          </span>
        }
      });
      view! {
        {connector}
        <div class="md-rpt-hop">
          <span class="md-rpt-hop-no md-mono" aria-hidden="true">
            {format!("{:02}", index + 1)}
          </span>
          <span class="md-rpt-hop-name">{move || kt_tracked(name)}</span>
          {(!link.is_empty())
            .then(|| view! { <span class="md-rpt-hop-link md-mono">{link}</span> })}
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-rpt-chain">
      <div class="md-rpt-chain-row">{hops}</div>
      <div class="md-rpt-chain-foot">
        <span class="md-rpt-chain-label md-mono">{move || t("knowledge.dvn-chain-payload-label")}</span>
        <span class="md-rpt-chain-value">{move || kt_tracked(DIGITAL_CHAIN_PAYLOAD)}</span>
      </div>
    </div>
  }
}
