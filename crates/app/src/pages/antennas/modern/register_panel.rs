//! 01 型式册面板：说明 + 图例 + 6 个族组（共 21 张型式卡）。

use ham_web_core::antennas::ANTENNA_FAMILIES;
use leptos::prelude::*;

use super::family_group::FamilyGroup;
use super::legend_bar::LegendBar;
use super::{register_intro_text, register_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RegisterPanel(active: RwSignal<Option<&'static str>>) -> impl IntoView {
  let groups = (0..ANTENNA_FAMILIES.len())
    .map(|index| view! { <FamilyGroup index=index active=active /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-an-register"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-an-register-title"
      aria_labelledby="md-an-register-title"
      id="md-an-register"
      title=TextValue::i18n("knowledge.an-register-title")
      meta=TextValue::from(Signal::derive(register_meta_text))
    >
      <p class="md-an-intro">{move || register_intro_text()}</p>
      <LegendBar />
      <div class="md-an-families">{groups}</div>
    </ModernPanel>
  }
}
