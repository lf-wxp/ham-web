//! 04 操作要点面板：五行操作记录（`<720` 编号与标签一行、正文换到下一行整宽）。
//!
//! 面板口径只留可读计数 `5 条`；标签只用于扫读，音色一条保留与设备故障的边界。

use ham_web_core::aurora::{AU_TIP_META, AURORA_TIPS};
use leptos::prelude::*;

use crate::kit_modern::knowledge_parts::ModernOpsPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn AuOpsPanel() -> impl IntoView {
  view! {
    <ModernOpsPanel
      class="md-au-ops"
      row_class="md-au-op"
      title_id="md-au-ops-title"
      title=TextValue::i18n("knowledge.au-ops-title")
      tips=AURORA_TIPS
      number_and_tag=|index| {
        let meta = AU_TIP_META[index];
        (meta.no, meta.tag)
      }
    />
  }
}
