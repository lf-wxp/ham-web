//! 03 操作要点面板：四行操作记录（`<720` 编号与标签一行、正文换到下一行整宽）。
//!
//! 面板口径只留可读计数 `4 条`；末条正文自带「灰线不适用于流星散射」的边界。

use ham_web_core::meteor_scatter::{MS_TIP_META, MS_TIPS};
use leptos::prelude::*;

use crate::kit_modern::knowledge_parts::ModernOpsPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn OpsPanel() -> impl IntoView {
  view! {
    <ModernOpsPanel
      class="md-ms-ops"
      row_class="md-ms-op"
      flush=true
      title_id="md-ms-ops-title"
      title=TextValue::i18n("knowledge.ms-ops-title")
      tips=MS_TIPS
      number_and_tag=|index| {
        let meta = MS_TIP_META[index];
        (meta.no, meta.tag)
      }
    />
  }
}
