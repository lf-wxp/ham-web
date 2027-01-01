//! 02 现场节点与报文面板：导语 + 两张节点卡（应急台站 / 中继保障）+ NTS 报文卡 + 脚注。
//!
//! 节点卡按 `EMCOMM_NODE_META` 派生，NTS 报文卡取 `EMCOMM_NTS_META` 与第 4 条概念；
//! 导语下沿与脚注上沿都是正文内缩进 14px 的分隔线（设计板 `.s9-ew-lead` / `.s9-ew-foot`），
//! 面板走 `ModernPanel` 默认正文内距，页面只给块间上 / 下间距。

use ham_web_core::emcomm::EMCOMM_NODE_META;
use leptos::prelude::*;

use super::labels::field_meta_text;
use super::node_card::EmcommNodeCard;
use super::nts_card::EmcommNtsCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EmcommFieldPanel() -> impl IntoView {
  let nodes = (0..EMCOMM_NODE_META.len())
    .map(|index| view! { <EmcommNodeCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ew-field-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ew-field-title"
      aria_labelledby="md-ew-field-title"
      id="md-ew-field"
      title=TextValue::i18n("knowledge.emcomm-field-title")
      meta=TextValue::from(Signal::derive(field_meta_text))
    >
      <p class="md-ew-lead">{move || t("knowledge.emcomm-field-lead")}</p>
      <div class="md-ew-nodes">{nodes}</div>
      <EmcommNtsCard />
      <ModernPanelFoot>{move || t("knowledge.emcomm-field-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
