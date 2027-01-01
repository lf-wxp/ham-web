//! 02 参与要点面板：4 行编号批注（编号 / 标签 + 右侧摘词标记 / 原文整句）。
//!
//! 面板走 `ModernPanel` 默认正文内距；列表行按 14px 规则横向贴到面板内沿，
//! 脚注贴边并用 `ModernPanelFoot`。四条顺序照 `IOTA_TIPS`，原文经 `kt_tracked`。

use ham_web_core::iota::IOTA_TIPS;
use leptos::prelude::*;

use super::labels::notes_meta_text;
use super::note_row::IotaNoteRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn IotaNotesPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-iota-notes-title"
      aria_labelledby="md-iota-notes-title"
      id="md-iota-notes"
      class="md-iota-notes"
      title=TextValue::i18n("knowledge.iota-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <ol class="md-iota-note-list">
        {(0..IOTA_TIPS.len())
          .map(|index| view! { <IotaNoteRow index=index /> })
          .collect_view()}
      </ol>
      <ModernPanelFoot>{move || t("knowledge.iota-notes-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
