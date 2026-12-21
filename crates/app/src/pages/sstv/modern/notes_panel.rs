//! 接收条面板：4 条操作要点（操作域 + 原文 + 关键词 chip）+ 读图提示。

use ham_web_core::sstv::SSTV_TIPS;
use leptos::prelude::*;

use super::notes_meta_text;
use super::panel_foot::PanelFoot;
use super::tip_row::TipRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn NotesPanel() -> impl IntoView {
  let rows = (0..SSTV_TIPS.len())
    .map(|index| view! { <TipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sv-notes-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.sv-notes-panel")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-sv-notes">{rows}</div>
      <PanelFoot>{move || t("knowledge.sv-notes-foot")}</PanelFoot>
    </ModernPanel>
  }
}
