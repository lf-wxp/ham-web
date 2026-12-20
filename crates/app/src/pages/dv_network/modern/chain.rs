//! 两族同形的 4 跳链路：跳（编号 / 名称 / 窄屏连接标签）+ 3 个连接（RF / IP / VoIP）
//! + 载荷行。
//!
//! 仅箭头是装饰。连接列和跳内标签由同一断点互斥显示，读屏始终能读到一份协议名。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::ChainMeta;
use crate::i18n::t;

#[component]
pub(super) fn Chain(meta: &'static ChainMeta) -> impl IntoView {
  let hops = (0..meta.hops.len())
    .map(|index| {
      let hop = &meta.hops[index];
      let no = format_ordinal(index);
      let connector = (index > 0).then(|| {
        view! {
          <span class="md-dvn-con">
            <em class="md-mono">{hop.link}</em>
            <i aria-hidden="true"></i>
          </span>
        }
      });
      view! {
        {connector}
        <div class="md-dvn-hop">
          <span class="md-dvn-hop-no md-mono" aria-hidden="true">{no}</span>
          <span class="md-dvn-hop-name">{move || t(hop.name_key)}</span>
          {(!hop.link.is_empty())
            .then(|| view! { <span class="md-dvn-hop-link md-mono">{hop.link}</span> })}
        </div>
      }
      .into_any()
    })
    .collect_view();

  view! {
    <div class="md-dvn-chain" data-tone=meta.tone>
      <div class="md-dvn-chain-row">{hops}</div>
      <div class="md-dvn-chain-foot">
        <span class="md-dvn-chain-label md-mono">
          {move || t("knowledge.dvn-chain-payload-label")}
        </span>
        <span class="md-dvn-chain-value" data-tone=meta.tone>
          {move || t(meta.payload_key)}
        </span>
      </div>
    </div>
  }
}
