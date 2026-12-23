//! 06 操作要点面板：三行操作记录（`<720` 编号与标签一行、正文换到下一行整宽）。
//!
//! 面板口径只留可读计数 `3 条`；标签只用于扫读。

use ham_web_core::eme::EME_TIPS;
use leptos::prelude::*;

use super::item_count_text;
use super::tip_row::EmeTipRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpsPanel() -> impl IntoView {
  let rows = (0..EME_TIPS.len())
    .map(|index| view! { <EmeTipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-eme-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-eme-ops-title"
      aria_labelledby="md-eme-ops-title"
      title=TextValue::i18n("knowledge.eme-ops-title")
      meta=TextValue::from(Signal::derive(|| item_count_text(EME_TIPS.len())))
    >
      <ol class="md-eme-ops">{rows}</ol>
    </ModernPanel>
  }
}
