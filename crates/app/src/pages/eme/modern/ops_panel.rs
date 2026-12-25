//! 06 操作要点面板：三行操作记录（`<720` 编号与标签一行、正文换到下一行整宽）。
//!
//! 面板口径只留可读计数 `3 条`；标签只用于扫读。

use ham_web_core::eme::{EME_TIP_META, EME_TIPS};
use leptos::prelude::*;

use crate::kit_modern::knowledge_parts::ModernOpsPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn OpsPanel() -> impl IntoView {
  view! {
    <ModernOpsPanel
      class="md-eme-tips-panel"
      row_class="md-eme-op"
      title_id="md-eme-ops-title"
      title=TextValue::i18n("knowledge.eme-ops-title")
      tips=EME_TIPS
      number_and_tag=|index| {
        let meta = EME_TIP_META[index];
        (meta.no, meta.tag)
      }
    />
  }
}
