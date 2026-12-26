//! 要点面板：5 条编号规则（分组标签 + 正文）。
//!
//! 5 条正文来自 `MODERN_DIGITAL_TIPS`（经知识库词典）；
//! 标签只是分组，不是复选框或筛选。

use ham_web_core::modern_digital_modes::MODERN_DIGITAL_TIPS;
use leptos::prelude::*;

use super::RULE_TAG_KEYS;
use crate::i18n::{pair, t};
use crate::kit_modern::knowledge_parts::item_count_text;
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};
use crate::ui::TextValue;

#[component]
pub(super) fn RulesPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(move || {
    pair(
      &item_count_text(MODERN_DIGITAL_TIPS.len()),
      &t("knowledge.atv-check-meta-tail"),
    )
  }));
  let classes = TipsPanelClasses {
    panel: "md-mdm-rules-panel",
    list: "md-mdm-rules",
    row: "md-mdm-rule",
    number: "md-mdm-rule-no md-mono",
    tag: "md-mdm-rule-tag",
    text: "md-mdm-rule-text",
  };
  view! {
    <ModernTipsPanel
      classes=classes
      tips=MODERN_DIGITAL_TIPS
      tag_keys=&RULE_TAG_KEYS
      meta=meta
    />
  }
}
