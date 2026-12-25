//! 03 使用要点面板：左侧功率下限刻度 + 右侧四行台账。
//!
//! 面板口径 = 可读计数 + 分组（`4 条 · 功率 / 时间 / 核验 / 边界`）；四条正文逐字，
//! 第 4 行是使用边界，单独用浅金底标出。

use ham_web_core::wspr::WSPR_NOTES;
use leptos::prelude::*;

use super::note_row::WpNoteRow;
use super::notes_meta_text;
use super::power_floor::WpPowerFloor;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WpOpsPanel() -> impl IntoView {
  let rows = (0..WSPR_NOTES.len())
    .map(|index| view! { <WpNoteRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wp-ops"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-wp-ops-title"
      aria_labelledby="md-wp-ops-title"
      title=TextValue::i18n("knowledge.wspr-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-wp-op-body">
        <WpPowerFloor />
        <ol class="md-wp-notes">{rows}</ol>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.wspr-ops-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
