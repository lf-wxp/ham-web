//! 03 操作要点面板：四行操作记录（`<720` 编号与标签一行、正文换到下一行整宽）。
//!
//! 面板口径只留可读计数 `4 条`；末条正文自带「灰线不适用于流星散射」的边界。

use ham_web_core::meteor_scatter::MS_TIPS;
use leptos::prelude::*;

use super::item_count_text;
use super::tip_row::MsTipRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpsPanel() -> impl IntoView {
  let rows = (0..MS_TIPS.len())
    .map(|index| view! { <MsTipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ms-ops"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-ms-ops-title"
      aria_labelledby="md-ms-ops-title"
      title=TextValue::i18n("knowledge.ms-ops-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(MS_TIPS.len())))
    >
      <ol class="md-ms-ops-list">{rows}</ol>
    </ModernPanel>
  }
}
