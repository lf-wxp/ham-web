//! 04 故障台面板：4 张故障卡（症状 + 表现 + 原文）+ 四站排查顺序与第 5 条原文。

use ham_web_core::connectors::FAULT_META;
use leptos::prelude::*;

use super::fault_card::CnFaultCard;
use super::faults_meta_text;
use super::order_block::CnOrderBlock;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CnFaultsPanel() -> impl IntoView {
  let cards = (0..FAULT_META.len())
    .map(|index| view! { <CnFaultCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-cn-faults"
      title_tag=PanelTitleTag::H2
      title_id="md-cn-faults-title"
      aria_labelledby="md-cn-faults-title"
      id="md-cn-faults"
      title=TextValue::i18n("knowledge.cn-faults-title")
      meta=TextValue::from(Signal::derive(faults_meta_text))
    >
      <div class="md-cn-fault-grid">{cards}</div>
      <CnOrderBlock />
    </ModernPanel>
  }
}
