//! 概念链面板：5 站按 core 原顺序排成一行（定义 → 采样方法 → 采样架构 → 设备 → 显示），
//! 站间用纯 CSS 画 1px 连线与箭头；图例给出分段计数（原理 3 → 硬件 1 → 显示 1）与读图提示。

use ham_web_core::sdr::{SDR_NODES, SdrSegment};
use leptos::prelude::*;

use super::chain_meta_text;
use super::node::Node;
use super::segment_key;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let nodes = (0..SDR_NODES.len())
    .map(|index| view! { <Node index=index /> })
    .collect_view();

  let legend = SdrSegment::ALL
    .into_iter()
    .enumerate()
    .flat_map(|(position, segment)| {
      let key = segment_key(segment);
      let count = segment.count().to_string();
      let mut parts: Vec<AnyView> = Vec::with_capacity(3);
      if position > 0 {
        parts.push(
          view! {
            " "
            <i aria-hidden="true">"→"</i>
            " "
          }
          .into_any(),
        );
      }
      parts.push(
        view! {
          <span>
            {move || t(key)}
            " "
            {count}
          </span>
        }
        .into_any(),
      );
      parts
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sdr-chain-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.sdr-chain-panel")
      meta=TextValue::from(Signal::derive(chain_meta_text))
    >
      <div class="md-sdr-chain">{nodes}</div>
      <div class="md-sdr-chain-legend">
        <span class="md-sdr-chain-legend-item">{legend}</span>
        <span class="md-sdr-chain-legend-note">
          {move || t("knowledge.sdr-chain-note")}
        </span>
      </div>
    </ModernPanel>
  }
}
