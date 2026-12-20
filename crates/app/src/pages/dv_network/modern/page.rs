//! 现代风数字语音组网页：页头（两族分列）→ 数字语音网络 → DMR 机理 →
//! 数字族接入要点 → 模拟中继联网 → 模拟族联网接入要点。

use ham_web_core::dv_network::{ANALOG_LINK_TIPS, DV_NETWORK_TIPS};
use leptos::prelude::*;

use super::ANALOG_TIP_TAG_KEYS;
use super::DIGITAL_TIP_TAG_KEYS;
use super::dmr_panel::DmrPanel;
use super::gw_panel::GwPanel;
use super::head::DvnHead;
use super::nets_panel::NetsPanel;
use super::tips_panel::TipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernDvNetworkPage() -> impl IntoView {
  // 页头、数字语音网络与 DMR 机理在桌面首屏可见；其后的三块分别排任务，
  // 按三语实测下限占位，避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-dvn-page">
        <DvnHead />
        <NetsPanel />
        <DmrPanel />
        <Deferred min_height="15rem">
          <TipsPanel
            panel_class="md-dvn-tips-panel md-dvn-tips-digital"
            title_key="knowledge.dvn-digital-tips-panel"
            group_key="knowledge.dvn-family-digital-group"
            tips=DV_NETWORK_TIPS
            tag_keys=&DIGITAL_TIP_TAG_KEYS
          />
        </Deferred>
        <Deferred min_height="18rem">
          <GwPanel />
        </Deferred>
        <Deferred min_height="18rem">
          <TipsPanel
            panel_class="md-dvn-tips-panel md-dvn-tips-analog"
            title_key="knowledge.dvn-link-tips-panel"
            group_key="knowledge.dvn-family-analog-group"
            tips=ANALOG_LINK_TIPS
            tag_keys=&ANALOG_TIP_TAG_KEYS
          />
        </Deferred>
      </div>
    </div>
  }
}
