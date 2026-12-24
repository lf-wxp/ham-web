//! 01 划分正册：图例条 + 7 个有划分的带（40 条划分 + 24 条脚注随首次引用）+ 面板脚注。

use ham_web_core::bands::BANDS;
use leptos::prelude::*;

use super::band_group::BandGroup;
use super::legend_bar::LegendBar;
use super::register_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RegisterPanel(
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let groups = BANDS
    .iter()
    .enumerate()
    .filter(|(_, band)| !band.allocations.is_empty())
    .map(|(band_index, _)| {
      view! { <BandGroup band_index=band_index active=active jump=jump /> }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bd-register"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bd-register-title"
      aria_labelledby="md-bd-register-title"
      title=TextValue::i18n("knowledge.bd-register-title")
      meta=TextValue::from(Signal::derive(register_meta_text))
    >
      <LegendBar />
      <div class="md-bd-groups">{groups}</div>
      <ModernPanelFoot class="md-bd-panel-foot">
        {move || t("knowledge.bd-register-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
