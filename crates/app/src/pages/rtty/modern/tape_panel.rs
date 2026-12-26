//! 操作纸条面板：4 条冲孔纸带式操作要点 + 脚注。

use ham_web_core::rtty::RTTY_TIPS;
use leptos::prelude::*;

use super::TIP_META;
use crate::kit_modern::TipsPanelClasses;
use crate::kit_modern::knowledge_parts::ModernDomainTipsPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn TapePanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-rt-tips",
    list: "md-rt-tape",
    row: "md-rt-tip",
    number: "md-rt-tip-no md-mono",
    tag: "md-rt-tip-tag",
    text: "md-rt-tip-text",
  };

  view! {
    <ModernDomainTipsPanel
      classes=classes
      key_class="md-rt-tip-key md-mono"
      title=TextValue::i18n("knowledge.rt-tips-panel")
      tips=RTTY_TIPS
      domains=&TIP_META
      foot=TextValue::i18n("knowledge.rt-tips-foot")
    />
  }
}
