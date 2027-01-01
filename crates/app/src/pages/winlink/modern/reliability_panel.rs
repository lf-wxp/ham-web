//! 03 可靠性与速率面板：导语 + ARQ / FEC 两张可靠性卡 + 读图提示。
//!
//! 导语下沿与脚注上沿都是正文内缩进 14px 的分隔线（设计板 `.s9-wlk-lead` 下沿
//! `border-bottom` / `.s9-wlk-foot` 上沿 `border-top`）；面板走 `ModernPanel` 默认正文内距。

use leptos::prelude::*;

use super::labels::{REL_CONCEPTS, rel_meta_text};
use super::rel_card::WinlinkRelCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WinlinkReliabilityPanel() -> impl IntoView {
  let cards = REL_CONCEPTS
    .iter()
    .map(|&index| view! { <WinlinkRelCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wlk-rel"
      title_tag=PanelTitleTag::H2
      title_id="md-wlk-rel-title"
      aria_labelledby="md-wlk-rel-title"
      id="md-wlk-rel"
      title=TextValue::i18n("knowledge.wlk-rel-title")
      meta=TextValue::from(Signal::derive(rel_meta_text))
    >
      <p class="md-wlk-lead">{move || t("knowledge.wlk-rel-lead")}</p>
      <div class="md-wlk-rel-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.wlk-rel-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
