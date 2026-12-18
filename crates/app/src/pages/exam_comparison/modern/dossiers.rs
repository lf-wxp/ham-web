//! 体系档案面板：三套体系各一张档案（机构 / 官方来源 / 收录状态）。

use leptos::prelude::*;

use super::dossier::Dossier;
use super::{SYSTEM_META, SYSTEMS, dossiers_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DossierPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(dossiers_meta_text));

  view! {
    <ModernPanel
      class="md-ec-dossiers"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.exam-comparison-dossiers-panel")
      meta=meta
    >
      <div class="md-ec-dossier-list">
        {SYSTEMS
          .iter()
          .zip(SYSTEM_META.iter())
          .map(|(system, meta)| view! { <Dossier system=system meta=meta /> })
          .collect_view()}
      </div>
    </ModernPanel>
  }
}
