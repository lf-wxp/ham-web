//! 页头右侧台站链：5 个节点（GPS / TX / DIGI / IGATE / NET）共用一条竖轨，只示意流向。
//!
//! 短键与名称来自 `ham_web_core::aprs::APR_STATION_CHAIN`（名称经知识库词典翻译）；
//! 整块是 `role="list"` 的五个 `listitem`，圆点与轨道是装饰（`aria-hidden`）。
//! `<720` 整块收起，正文报告链已表达同一链路。

use ham_web_core::aprs::APR_STATION_CHAIN;
use leptos::prelude::*;

use super::{station_chain_aria_text, translated};
use crate::i18n::t;

#[component]
pub(super) fn StationChain() -> impl IntoView {
  let total = format!("{:02}", APR_STATION_CHAIN.len());
  let nodes = APR_STATION_CHAIN
    .iter()
    .map(|node| {
      view! {
        <div class="md-apr-station-node" data-tone=node.tone.as_str() role="listitem">
          <span class="md-apr-station-dot" aria-hidden="true"></span>
          <span class="md-apr-station-key md-mono">{node.key}</span>
          <div class="md-apr-station-body">
            <b>{translated(node.name)}</b>
          </div>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-apr-station">
      <div class="md-apr-station-head">
        <span>{move || t("knowledge.apr-station-chain")}</span>
        <span class="md-mono">{total}</span>
      </div>
      <div class="md-apr-station-list" role="list" aria-label=station_chain_aria_text>
        {nodes}
      </div>
      <p class="md-apr-station-note">{move || t("knowledge.apr-station-chain-note")}</p>
    </div>
  }
}
