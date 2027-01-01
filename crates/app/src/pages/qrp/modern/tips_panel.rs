//! 04 上台四条面板：第 1 条总和卡 + 02–04 三张平行卡 + 脚注。
//!
//! 第 1 条按 `QRP_TIP_META` 的 `lead` 找总则，其余条目保持源顺序平行排列；
//! 不新增第 5 条，也不把它们读成先后步骤。

use ham_web_core::qrp::{QRP_TIP_META, QRP_TIPS};
use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::rule_card::QrpRuleCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QrpTipsPanel() -> impl IntoView {
  let lead_index = QRP_TIP_META.iter().position(|meta| meta.lead).unwrap_or(0);
  let rest = (0..QRP_TIPS.len())
    .filter(|&index| index != lead_index)
    .map(|index| view! { <QrpRuleCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qrp-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-qrp-tips-title"
      aria_labelledby="md-qrp-tips-title"
      id="md-qrp-tips"
      flush=true
      title=TextValue::i18n("knowledge.qrp-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <QrpRuleCard index=lead_index lead=true />
      <div class="md-qrp-rules">{rest}</div>
      <ModernPanelFoot>{move || t("knowledge.qrp-tips-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
