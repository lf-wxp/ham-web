//! 弱信号协议面板：短帧 3 条与长积分 2 条两组，组内每卡给协议名（等宽 20px）、
//! 「调制与周期」徽标与机理原文。
//!
//! 分组依据是原文「调制与周期」列的周期，组名与组注是呈现派生；协议名、
//! 调制与周期、机理逐字照录 core，不作灵敏度换算。

use ham_web_core::digital_comms::WeakGroup;
use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::weak_group::WeakGroupBlock;
use super::weak_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WeakPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(weak_meta_text));
  let groups = (0..WeakGroup::ALL.len())
    .map(|index| view! { <WeakGroupBlock index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dcm-weak-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dcm-weak-panel")
      meta=meta
    >
      <div class="md-dcm-weak-groups">{groups}</div>
      <PanelFoot>{move || t("knowledge.dcm-weak-foot")}</PanelFoot>
    </ModernPanel>
  }
}
