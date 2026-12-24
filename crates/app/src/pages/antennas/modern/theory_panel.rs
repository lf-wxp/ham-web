//! 03 理论要点面板：6 条读表口径，每条带原文里的公式片段。

use ham_web_core::antennas::ANTENNA_THEORY;
use leptos::prelude::*;

use super::theory_item::TheoryItem;
use super::{theory_intro_text, theory_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TheoryPanel() -> impl IntoView {
  let items = (0..ANTENNA_THEORY.len())
    .map(|index| view! { <TheoryItem index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-an-theory"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-an-theory-title"
      aria_labelledby="md-an-theory-title"
      id="md-an-theory"
      title=TextValue::i18n("knowledge.an-theory-title")
      meta=TextValue::from(Signal::derive(|| theory_meta_text(ANTENNA_THEORY.len())))
    >
      <p class="md-an-intro">{move || theory_intro_text()}</p>
      <div class="md-an-tgrid">{items}</div>
    </ModernPanel>
  }
}
