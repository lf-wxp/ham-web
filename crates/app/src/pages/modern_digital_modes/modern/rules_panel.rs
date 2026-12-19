//! 要点面板：5 条编号规则（分组标签 + 正文）。
//!
//! 5 条正文来自 `MODERN_DIGITAL_TIPS`（经知识库词典）；
//! 标签只是分组，不是复选框或筛选。

use ham_web_core::modern_digital_modes::MODERN_DIGITAL_TIPS;
use leptos::prelude::*;

use super::{RULE_TAG_KEYS, ordinal};
use crate::data::kt_tracked;
use crate::i18n::{pair, t, tp};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

/// 「N 条」复数文案（复用速查清单的通用条目计数词条）。
fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

#[component]
pub(super) fn RulesPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(move || {
    pair(
      &item_count_text(MODERN_DIGITAL_TIPS.len()),
      &t("knowledge.atv-check-meta-tail"),
    )
  }));
  view! {
    <ModernPanel
      class="md-mdm-rules-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdm-rules-panel")
      meta=meta
    >
      <div class="md-mdm-rules">
        {MODERN_DIGITAL_TIPS
          .iter()
          .enumerate()
          .map(|(index, tip)| {
            let tag_key = RULE_TAG_KEYS[index];
            view! {
              <article class="md-mdm-rule" data-rule=(index + 1).to_string()>
                <span class="md-mdm-rule-no md-mono" aria-hidden="true">
                  {ordinal(index)}
                </span>
                <span class="md-mdm-rule-tag">{move || t(tag_key)}</span>
                <p class="md-mdm-rule-text">{move || kt_tracked(tip)}</p>
              </article>
            }
          })
          .collect_view()}
      </div>
    </ModernPanel>
  }
}
