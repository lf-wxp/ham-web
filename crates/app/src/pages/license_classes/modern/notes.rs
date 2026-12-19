//! 备考要点面板：5 条编号 + 短标签 + 原文（逐字照录 `CLASS_TIPS`）+ 脚注。

use ham_web_core::license_classes::CLASS_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{notes_meta_text, tip_label};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ExamNotes() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(notes_meta_text));

  view! {
    <ModernPanel
      class="md-lc-notes-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.lc-notes-panel")
      meta=meta
    >
      <div class="md-lc-notes" role="list">
        {CLASS_TIPS
          .iter()
          .enumerate()
          .map(|(index, &tip)| {
            let no = format_ordinal(index);
            let data_tip = (index + 1).to_string();
            view! {
              <div class="md-lc-note" role="listitem" data-tip=data_tip>
                <span class="md-lc-note-no md-mono">{no}</span>
                <span class="md-lc-note-label md-mono">
                  {move || tip_label(index)}
                </span>
                <p>{move || kt_tracked(tip)}</p>
              </div>
            }
          })
          .collect_view()}
      </div>
      <div class="md-lc-panel-foot">
        {move || t("knowledge.lc-notes-foot")}
      </div>
    </ModernPanel>
  }
}
