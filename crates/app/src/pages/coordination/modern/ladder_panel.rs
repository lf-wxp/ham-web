//! 02 层级梯面板：5 层 L0–L4 纵梯 + 读图注。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），口径是层数；层级行由 `TierRow` 渲染。

use leptos::prelude::*;

use super::tier_row::TierRow;
use super::tier_unit_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

/// 层级梯面板标题 id（`aria-labelledby` 指向它）。
pub(super) const TIERS_TITLE_ID: &str = "md-co-tiers-title";

/// 面板滚动锚点与测试定位 id。
pub(super) const TIERS_ID: &str = "md-co-tiers";

#[component]
pub(super) fn LadderPanel() -> impl IntoView {
  let rows = (0..ham_web_core::coordination::tier_count())
    .map(|index| view! { <TierRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-co-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=TIERS_TITLE_ID
      id=TIERS_ID
      aria_labelledby=TIERS_TITLE_ID
      title=Signal::derive(|| format!("02 {}", t("knowledge.co-tiers-panel")))
      meta=TextValue::from(Signal::derive(tier_unit_text))
    >
      <ol class="md-co-ladder">{rows}</ol>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.co-tiers-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
