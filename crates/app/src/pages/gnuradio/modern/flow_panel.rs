//! 流图台面板：左侧示例画布（4 个节点取自「上手要点」第 1 条）与右侧 5 个概念积木。
//!
//! 画布是 `role="group"`，用读屏名说明「示例流图：信号源、低通、解调、音频输出」；
//! 画布不可拖拽、不可连线、不可运行，积木不可点击。

use ham_web_core::gnuradio::{GNU_FLOW_NODES, GNU_RADIO_CONCEPTS};
use leptos::prelude::*;

use super::block_card::BlockCard;
use super::{canvas_aria_text, canvas_blocks_text, flow_meta_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FlowPanel() -> impl IntoView {
  let nodes = GNU_FLOW_NODES
    .iter()
    .enumerate()
    .map(|(index, node)| {
      let name = node.name;
      let out = (index + 1 < GNU_FLOW_NODES.len())
        .then(|| view! { <span class="md-gnu-node-out" aria-hidden="true"></span> });
      view! {
        <div class="md-gnu-node" data-kind=node.kind.as_str()>
          <b class="md-gnu-node-name">{move || kt_tracked(name)}</b>
          <i class="md-gnu-node-en md-mono">{node.en}</i>
          {out}
        </div>
      }
    })
    .collect_view();

  let blocks = (0..GNU_RADIO_CONCEPTS.len())
    .map(|index| view! { <BlockCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gnu-flow-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.gnu-flow-panel")
      meta=TextValue::from(Signal::derive(flow_meta_text))
    >
      <div class="md-gnu-flow">
        <div class="md-gnu-canvas" role="group" aria-label=canvas_aria_text>
          <div class="md-gnu-canvas-head">
            <span>{move || t("knowledge.gnu-canvas-title")}</span>
            <span class="md-mono">{move || canvas_blocks_text()}</span>
          </div>
          <div class="md-gnu-canvas-body">{nodes}</div>
          <p class="md-gnu-canvas-foot">{move || t("knowledge.gnu-canvas-note")}</p>
        </div>
        <div class="md-gnu-blocks">{blocks}</div>
      </div>
    </ModernPanel>
  }
}
