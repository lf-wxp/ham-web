//! 01 测向链路面板：ARDF 定义条 + 隐蔽电台 / 测向天线 / 测向原理三节点 + 输出轴 + 脚注。
//!
//! 面板用 `flush` 正文（全宽背景条与三列节点轨贯穿面板内沿，行内距由页面给）；
//! 4 条概念逐字取自 `ham_web_core::ardf::ardf_chain()`（信号链顺序）。脚注只留
//! 读者需要的顺序提示。

use ham_web_core::ardf::ardf_chain;
use leptos::prelude::*;

use super::chain_lead::ChainLead;
use super::chain_node::ChainNode;
use super::chain_out::ChainOut;
use super::labels::concept_count_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let chain = ardf_chain();
  let lead = chain[0];
  let nodes = [chain[1], chain[2], chain[3]];
  view! {
    <ModernPanel
      class="md-ardf-chain"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ardf-chain-title"
      aria_labelledby="md-ardf-chain-title"
      id="md-ardf-chain"
      title=TextValue::i18n("knowledge.ardf-chain-title")
      meta=TextValue::from(Signal::derive(concept_count_text))
    >
      <ChainLead index=0 concept=lead />
      <div class="md-ardf-nodes">
        {nodes
          .into_iter()
          .enumerate()
          .map(|(offset, concept)| {
            view! { <ChainNode index=offset + 1 concept=concept /> }
          })
          .collect_view()}
      </div>
      <ChainOut />
      <ModernPanelFoot>{move || t("knowledge.ardf-chain-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
