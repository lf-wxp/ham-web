//! 04 操作要点面板：五行操作记录（`<720` 编号与标签一行、正文换到下一行整宽）。
//!
//! 面板口径只留可读计数 `5 条`；标签只用于扫读，末条保留音色与设备故障的边界。

use ham_web_core::aurora::AURORA_TIPS;
use leptos::prelude::*;

use super::item_count_text;
use super::tip_row::AuTipRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AuOpsPanel() -> impl IntoView {
  let rows = (0..AURORA_TIPS.len())
    .map(|index| view! { <AuTipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-au-ops"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-au-ops-title"
      aria_labelledby="md-au-ops-title"
      title=TextValue::i18n("knowledge.au-ops-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(AURORA_TIPS.len())))
    >
      <ol class="md-au-ops-list">{rows}</ol>
    </ModernPanel>
  }
}
