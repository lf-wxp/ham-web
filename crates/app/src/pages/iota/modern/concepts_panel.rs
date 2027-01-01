//! 01 核心概念面板：IOTA 字标与编号解剖、两张角色卡、金边奖状条与关系链。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；首块概念双列、角色双列与关系链
//! 作为带背景 / 分隔线的块按 14px 规则横向贴到面板内沿，带左侧金轨的奖状条保持内缩。
//! 脚注只保留读者需要的边界提示。

use leptos::prelude::*;

use super::award_strip::IotaAwardStrip;
use super::code_block::IotaCodeBlock;
use super::flow_chain::IotaFlowChain;
use super::labels::concepts_meta_text;
use super::program_block::IotaProgramBlock;
use super::role_card::IotaRoleCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn IotaConceptsPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-iota-concepts-title"
      aria_labelledby="md-iota-concepts-title"
      id="md-iota-concepts"
      class="md-iota-concepts"
      title=TextValue::i18n("knowledge.iota-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <div class="md-iota-concepts-body">
        <IotaProgramBlock />
        <IotaCodeBlock />
      </div>
      <div class="md-iota-roles">
        <IotaRoleCard index=0 />
        <IotaRoleCard index=1 />
      </div>
      <IotaAwardStrip />
      <IotaFlowChain />
      <ModernPanelFoot>{move || t("knowledge.iota-concepts-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
