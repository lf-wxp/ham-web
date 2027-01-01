//! 02 调制方式面板：C3 / C4 两张路线卡 + 介质条 + A / B / C 三组六行调制架 + 读图提示。
//!
//! 面板走 `ModernPanel` 默认正文内距（14px），页面只给块间上 / 下间距；六行的方式 /
//! 类型 / 说明逐字保留，右侧摘词只用于扫读。

use ham_web_core::winlink::WINLINK_MODE_GROUP_META;
use leptos::prelude::*;

use super::concept_card::WinlinkConceptCard;
use super::labels::{MODEM_CONCEPTS, modes_meta_text};
use super::mode_group::WinlinkModeGroup;
use super::transport::WinlinkTransport;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WinlinkModesPanel() -> impl IntoView {
  let intro = MODEM_CONCEPTS
    .iter()
    .map(|&index| view! { <WinlinkConceptCard index=index /> })
    .collect_view();
  let groups = (0..WINLINK_MODE_GROUP_META.len())
    .map(|index| view! { <WinlinkModeGroup index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wlk-modes"
      title_tag=PanelTitleTag::H2
      title_id="md-wlk-modes-title"
      aria_labelledby="md-wlk-modes-title"
      id="md-wlk-modes"
      title=TextValue::i18n("knowledge.wlk-modes-title")
      meta=TextValue::from(Signal::derive(modes_meta_text))
    >
      <div class="md-wlk-modem-intro">{intro}</div>
      <WinlinkTransport />
      <div class="md-wlk-mode-groups">{groups}</div>
      <ModernPanelFoot>{move || t("knowledge.wlk-modes-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
