//! 04 应用与要点面板：左取舍卡（`0–500 km` + 近距 ↑ / DX ↓ + 三枚旗标）+ 右四条编号要点。
//!
//! 四条要点逐字取自 `NVIS_TIPS`；旗标只取原文里的词；面板脚注只保留使用边界。

use ham_web_core::nvis::NVIS_TIPS;
use leptos::prelude::*;

use super::labels::notes_meta_text;
use super::tip_row::NvisTipRow;
use super::trade_card::NvisTradeCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn NvisNotesPanel() -> impl IntoView {
  let tips = (0..NVIS_TIPS.len())
    .map(|index| view! { <NvisTipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-nvis-notes-title"
      aria_labelledby="md-nvis-notes-title"
      id="md-nvis-notes"
      title=TextValue::i18n("knowledge.nvis-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-nvis-notes-body">
        <NvisTradeCard />
        <ol class="md-nvis-note-list">{tips}</ol>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.nvis-notes-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
