//! 数字通信链路面板：发端 4 卡 → 虚线「无线信道」→ 收端 2 卡。
//!
//! 发端 / 收端与信道位置是呈现派生：原文前四步从信源走到天线，后两步从
//! 接收与同步走到译码还原；六步名称与说明逐字照录 core，顺序不变。

use leptos::prelude::*;

use super::chain_row::ChainRow;
use super::panel_foot::PanelFoot;
use super::{chain_foot_text, chain_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;
use ham_web_core::digital_comms::ChainSide;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(chain_meta_text));

  view! {
    <ModernPanel
      class="md-dcm-chain-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dcm-chain-panel")
      meta=meta
    >
      <div class="md-dcm-chain">
        <ChainRow side=ChainSide::Tx />
        <div class="md-dcm-channel">
          <span class="md-dcm-channel-line" aria-hidden="true"></span>
          <span class="md-dcm-channel-name">
            {move || t("knowledge.dcm-channel")}
          </span>
          <span class="md-dcm-channel-line" aria-hidden="true"></span>
        </div>
        <ChainRow side=ChainSide::Rx />
      </div>
      <PanelFoot>{move || chain_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
