//! 04 值班五律面板：第 1 条总则卡（含印章）+ 02–05 四张平行纪律卡 + 脚注。
//!
//! 第 1 条按 `emcomm_lead_rule_index` 找总则，其余条目保持源顺序平行排列；
//! 不新增第 6 条，也不把它们读成执行步骤或现场优先级排序。

use ham_web_core::emcomm::{EMCOMM_TIPS, emcomm_lead_rule_index};
use leptos::prelude::*;

use super::labels::rules_meta_text;
use super::rule_card::EmcommRuleCard;
use super::rule_lead::EmcommRuleLead;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EmcommRulesPanel() -> impl IntoView {
  let lead_index = emcomm_lead_rule_index();
  let rest = (0..EMCOMM_TIPS.len())
    .filter(|&index| index != lead_index)
    .map(|index| view! { <EmcommRuleCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ew-rules-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ew-rules-title"
      aria_labelledby="md-ew-rules-title"
      id="md-ew-rules"
      title=TextValue::i18n("knowledge.emcomm-rules-title")
      meta=TextValue::from(Signal::derive(rules_meta_text))
    >
      <EmcommRuleLead index=lead_index />
      <div class="md-ew-rule-grid">{rest}</div>
      <ModernPanelFoot>{move || t("knowledge.emcomm-rules-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
