//! 接收条面板：4 条操作要点（操作域 + 原文 + 关键词 chip）+ 读图提示。

use ham_web_core::sstv::SSTV_TIPS;
use leptos::prelude::*;

use super::TIP_META;
use crate::kit_modern::TipsPanelClasses;
use crate::kit_modern::knowledge_parts::ModernDomainTipsPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn NotesPanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-sv-notes-panel",
    list: "md-sv-notes",
    row: "md-sv-tip",
    number: "md-sv-tip-no md-mono",
    tag: "md-sv-tip-tag",
    text: "md-sv-tip-text",
  };

  view! {
    <ModernDomainTipsPanel
      classes=classes
      key_class="md-sv-tip-key md-mono"
      title=TextValue::i18n("knowledge.sv-notes-panel")
      tips=SSTV_TIPS
      domains=&TIP_META
      foot=TextValue::i18n("knowledge.sv-notes-foot")
    />
  }
}
