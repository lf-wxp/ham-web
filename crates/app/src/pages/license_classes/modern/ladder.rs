//! 操作证阶梯面板：规则行 + 三张类别卡（频率 / 两段功率闸门 / 说明 / 场景）+ 脚注。

use ham_web_core::reference::LICENSE_CLASSES;
use leptos::prelude::*;

use super::class_card::ClassCard;
use super::rule_row::RuleRow;
use super::{ladder_meta_text, power_limits, threshold_text};
use crate::i18n::{tf, tf_parts};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ClassLadder() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(ladder_meta_text));

  view! {
    <ModernPanel
      class="md-lc-ladder"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.lc-ladder-panel")
      meta=meta
    >
      <RuleRow tag_key="knowledge.lc-ladder-rule-tag">
        {move || {
          let parts = tf_parts("knowledge.lc-ladder-rule");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          let [limit_a, limit_b, limit_c] = power_limits();
          view! {
            {part(0)}
            {threshold_text()}
            {part(1)}
            <b>{limit_a}</b>
            {part(2)}
            <b>{limit_b}</b>
            {part(3)}
            <b>{limit_c}</b>
            {part(4)}
          }
        }}
      </RuleRow>
      <div class="md-lc-classes">
        {LICENSE_CLASSES
          .iter()
          .enumerate()
          .map(|(index, row)| view! { <ClassCard index=index row=row /> })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || {
          let threshold = threshold_text();
          tf("knowledge.lc-ladder-foot", &[&threshold])
        }}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
