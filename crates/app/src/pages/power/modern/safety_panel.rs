//! 03 安全红线：短路与锂电池充电 2 条并排成台。

use ham_web_core::power::POWER_SAFETY;
use leptos::prelude::*;

use super::labels::safety_meta_text;
use super::safety_line::PwSafetyLine;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwSafetyPanel() -> impl IntoView {
  let lines = (0..POWER_SAFETY.len())
    .map(|index| view! { <PwSafetyLine index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pw-safety-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pw-safety-title"
      aria_labelledby="md-pw-safety-title"
      id="md-pw-safety"
      title=TextValue::i18n("knowledge.pw-safety-title")
      meta=TextValue::from(Signal::derive(safety_meta_text))
    >
      <ol class="md-pw-lines">{lines}</ol>
    </ModernPanel>
  }
}
