//! 01 组织与概念面板：导语 + 三张证章卡（ARES / RACES / EmComm）+ 脚注。
//!
//! 三张卡按 `EMCOMM_ORG_META` 派生，顺序同 `EMCOMM_CONCEPTS` 前 3 条；导语下沿与脚注上沿
//! 都是正文内缩进 14px 的分隔线（设计板 `.s9-ew-lead` 下沿 `border-bottom` / `.s9-ew-foot`
//! 上沿 `border-top`），面板走 `ModernPanel` 默认正文内距，页面只给块间上 / 下间距。

use ham_web_core::emcomm::EMCOMM_ORG_META;
use leptos::prelude::*;

use super::labels::orgs_meta_text;
use super::org_card::EmcommOrgCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EmcommOrgsPanel() -> impl IntoView {
  let cards = (0..EMCOMM_ORG_META.len())
    .map(|index| view! { <EmcommOrgCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ew-orgs-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ew-orgs-title"
      aria_labelledby="md-ew-orgs-title"
      id="md-ew-orgs"
      title=TextValue::i18n("knowledge.emcomm-orgs-title")
      meta=TextValue::from(Signal::derive(orgs_meta_text))
    >
      <p class="md-ew-lead">{move || t("knowledge.emcomm-orgs-lead")}</p>
      <div
        class="md-ew-org-list"
        role="list"
        aria-label=Signal::derive(move || t("knowledge.emcomm-orgs-aria"))
      >
        {cards}
      </div>
      <ModernPanelFoot>{move || t("knowledge.emcomm-orgs-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
