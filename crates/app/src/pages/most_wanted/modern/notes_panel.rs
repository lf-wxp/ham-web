//! 03 读法与策略面板：左栏 4 条稀有度概念（编号 + 术语 + 说明），右栏 4 条追台策略
//! （编号 + 原文）；`≥900` 两栏并排，窄屏上下排列，编号只表示阅读顺序。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；四条顺序照 `WANTED_CONCEPTS` /
//! `WANTED_TIPS`，原文经 `kt_tracked`。

use ham_web_core::most_wanted::{WANTED_CONCEPTS, WANTED_TIPS};
use leptos::prelude::*;

use super::concept_row::RareConceptRow;
use super::labels::{concepts_meta_text, notes_meta_text, tips_meta_text};
use super::tip_row::RareTipRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RareNotesPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-rare-notes-title"
      aria_labelledby="md-rare-notes-title"
      id="md-rare-notes"
      class="md-rare-notes"
      title=TextValue::i18n("knowledge.rare-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-rare-notes-grid">
        <div class="md-rare-note-col">
          <div class="md-rare-subhead">
            <h3>{move || t("log.rarity-concepts")}</h3>
            <span class="md-mono">{move || concepts_meta_text()}</span>
          </div>
          <ol class="md-rare-concept-list">
            {(0..WANTED_CONCEPTS.len())
              .map(|index| view! { <RareConceptRow index=index /> })
              .collect_view()}
          </ol>
        </div>
        <div class="md-rare-note-col">
          <div class="md-rare-subhead">
            <h3>{move || t("log.chasing-strategy")}</h3>
            <span class="md-mono">{move || tips_meta_text()}</span>
          </div>
          <ol class="md-rare-tip-list">
            {(0..WANTED_TIPS.len())
              .map(|index| view! { <RareTipRow index=index /> })
              .collect_view()}
          </ol>
        </div>
      </div>
      <ModernPanelFoot>{move || t("knowledge.rare-notes-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
