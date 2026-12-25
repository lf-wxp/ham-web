//! R · 可懂度（5 级）：5 格横条，一格一档（代码 + 5 格 pips + 含义）。

use ham_web_core::rst::READABILITY;
use leptos::prelude::*;

use super::{R_ID, R_TITLE_ID, readability_meta_text};
use crate::data::kt_tracked;
use crate::i18n::tf;
use crate::kit_modern::{
  ModernPanel, ModernPanelFoot, ModernStepMeter, PanelFootStyle, PanelTitleTag, StepShape,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RstReadability() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(readability_meta_text));
  let total = READABILITY.len() as u8;

  view! {
    <ModernPanel
      id=R_ID
      tabindex="-1"
      aria_labelledby=R_TITLE_ID
      title_id=R_TITLE_ID
      class="md-rst-r"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rst-r-panel")
      meta=meta
    >
      <div class="md-rst-r-grid">
        {READABILITY
          .iter()
          .enumerate()
          .map(|(index, &(code, meaning))| {
            let level = (index + 1) as u8;
            view! {
              <div class="md-rst-r-cell">
                <span class="md-rst-r-code md-mono">{move || kt_tracked(code)}</span>
                <ModernStepMeter
                  shape=StepShape::Pip
                  filled=Signal::stored(level)
                  total=Signal::stored(total)
                />
                <p class="md-rst-r-meaning">{move || kt_tracked(meaning)}</p>
              </div>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || {
          tf(
            "knowledge.rst-r-foot",
            &[
              &ham_web_core::rst::SIGNAL_STRENGTH.len().to_string(),
              &READABILITY.len().to_string(),
            ],
          )
        }}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
