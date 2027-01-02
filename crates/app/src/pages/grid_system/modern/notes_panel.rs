//! 03 三条读法面板：三条 core 说明并排（≤720px 单列），第 3 条附现有入口链接。

use ham_web_core::grid_system::GRID_NOTES;
use leptos::prelude::*;

use super::labels::notes_meta_text;
use super::note_card::GrNoteCard;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GrNotesPanel() -> impl IntoView {
  let notes = (0..GRID_NOTES.len())
    .map(|index| view! { <GrNoteCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gr-notes"
      title_tag=PanelTitleTag::H2
      title_id="md-gr-notes-title"
      aria_labelledby="md-gr-notes-title"
      id="md-gr-notes"
      title=TextValue::i18n("knowledge.gr-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-gr-notes-grid">{notes}</div>
    </ModernPanel>
  }
}
