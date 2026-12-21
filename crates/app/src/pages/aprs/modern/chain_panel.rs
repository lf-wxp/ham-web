//! 报告链面板：APRS 导语 + 四张链路卡（定位 → 信标 → 数字中继 → IGate）+ 连接器 + 脚注。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），脚注走 `ModernPanelFoot`；连接器 `aria-hidden`，
//! 2×2 / 单列时由序号 02–05 继续给出顺序。

use ham_web_core::aprs::APR_CHAIN;
use leptos::prelude::*;

use super::chain_meta_text;
use super::chain_node::ChainNode;
use super::lead::LeadCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let nodes = (0..APR_CHAIN.len())
    .map(|index| {
      let link = (index + 1 < APR_CHAIN.len()).then(|| {
        view! {
          <span class="md-apr-link" aria-hidden="true">
            <i></i>
          </span>
        }
      });
      view! {
        <ChainNode index=index />
        {link}
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-apr-chain-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.apr-chain-panel")
      meta=TextValue::from(Signal::derive(chain_meta_text))
    >
      <LeadCard />
      <div class="md-apr-chain">{nodes}</div>
      <ModernPanelFoot class="md-apr-panel-foot">
        {move || t("knowledge.apr-chain-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
