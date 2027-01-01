//! 01 系统与网关面板：四段链路条（通栏背景）+ C1 / C2 两张概念卡 + 读图提示。
//!
//! 链路条是首块背景条，按 14px 规则用负外边距贴到面板内沿（左右与顶边），其余内容留在
//! `ModernPanel` 默认正文内距里；面板内只给块间上 / 下间距。

use leptos::prelude::*;

use super::chain::WinlinkChain;
use super::concept_card::WinlinkConceptCard;
use super::labels::{SYSTEM_CONCEPTS, system_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WinlinkSystemPanel() -> impl IntoView {
  let cards = SYSTEM_CONCEPTS
    .iter()
    .map(|&index| view! { <WinlinkConceptCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wlk-system"
      title_tag=PanelTitleTag::H2
      title_id="md-wlk-system-title"
      aria_labelledby="md-wlk-system-title"
      id="md-wlk-system"
      title=TextValue::i18n("knowledge.wlk-system-title")
      meta=TextValue::from(Signal::derive(system_meta_text))
    >
      <div class="md-wlk-chain-wrap">
        <div class="md-wlk-chain-head">
          <span>{move || t("knowledge.wlk-chain-head")}</span>
          <span class="md-mono">{move || t("knowledge.wlk-chain-seq")}</span>
        </div>
        <WinlinkChain />
      </div>
      <div class="md-wlk-sys-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.wlk-system-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
