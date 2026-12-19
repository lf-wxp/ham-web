//! 专用工作台（`DEDICATED RIGS`）：四条独立路由的 2×2 入口卡（不复制工作台主体）。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::super::tools_page::TOOL_WORKBENCHES;
use super::workbench::{WORKBENCH_NOTES, workbench_title};
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn DedicatedRigs() -> impl IntoView {
  let n = TOOL_WORKBENCHES.len();
  let n_s = n.to_string();

  view! {
    <ModernPanel
      title=TextValue::i18n("tools.deck-rigs-title")
      meta=Signal::derive(move || tf("tools.deck-rigs-meta", &[&n_s]))
    >
      <div class="md-tools-rigs">
        <p class="md-tools-rigs-note">{move || t("tools.workbenches-note")}</p>
        <div class="md-tools-riggrid">
          {TOOL_WORKBENCHES
            .iter()
            .zip(WORKBENCH_NOTES.iter())
            .enumerate()
            .map(|(index, (path, note))| {
              let path = *path;
              let note = *note;
              view! {
                <a class="md-tools-rig" href=path>
                  <span class="md-tools-rig-no" aria-hidden="true">{format_ordinal(index)}</span>
                  <span class="md-tools-rig-title">
                    {move || crate::data::core_text_tracked(workbench_title(path))}
                  </span>
                  <span class="md-tools-rig-note">{move || t(note)}</span>
                  <span class="md-tools-rig-route">
                    {path}
                    <ModernIcon kind=MIcon::ArrowRight />
                  </span>
                </a>
              }
            })
            .collect_view()}
        </div>
      </div>
    </ModernPanel>
  }
}
