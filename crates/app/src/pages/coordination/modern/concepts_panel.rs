//! 01 概念台面板：C01–C09 的 3×3 定义表 + 口径注。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），口径是概念条数；格子按宽屏 3 列 / 平板 2 列 /
//! 手机单列排布（列数在 `63-coordination.css`）。

use leptos::prelude::*;

use super::concept_cell::ConceptCell;
use super::concept_count_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

/// 概念台面板标题 id（`aria-labelledby` 指向它）。
pub(super) const CONCEPTS_TITLE_ID: &str = "md-co-concepts-title";

/// 面板滚动锚点与测试定位 id。
pub(super) const CONCEPTS_ID: &str = "md-co-concepts";

#[component]
pub(super) fn ConceptsPanel() -> impl IntoView {
  let cells = (0..ham_web_core::coordination::concept_count())
    .map(|index| view! { <ConceptCell index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-co-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=CONCEPTS_TITLE_ID
      id=CONCEPTS_ID
      aria_labelledby=CONCEPTS_TITLE_ID
      title=Signal::derive(|| format!("01 {}", t("knowledge.co-concepts-panel")))
      meta=TextValue::from(Signal::derive(concept_count_text))
    >
      <div class="md-co-concepts-grid">{cells}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.co-concepts-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
