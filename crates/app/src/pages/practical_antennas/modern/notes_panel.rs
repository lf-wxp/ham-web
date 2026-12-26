//! 02 原理注记面板：说明 + 2 × 2 四张注记卡 + 读图小注。

use ham_web_core::practical_antennas::PRACTICAL_NOTES;
use leptos::prelude::*;

use super::labels::notes_meta_text;
use super::note_card::PtNoteCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PtNotesPanel() -> impl IntoView {
  let cards = (0..PRACTICAL_NOTES.len())
    .map(|index| view! { <PtNoteCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pt-notes"
      title_tag=PanelTitleTag::H2
      title_id="md-pt-notes-title"
      aria_labelledby="md-pt-notes-title"
      id="md-pt-notes"
      title=TextValue::i18n("knowledge.pt-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <p class="md-pt-intro">{move || t("knowledge.pt-notes-intro")}</p>
      <div class="md-pt-notes-grid">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.pt-notes-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
