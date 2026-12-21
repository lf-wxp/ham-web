//! 卫星架面板：137 MHz 与 1.7 GHz 两段（各一条频点尺 + 卫星行）+ 读图提示。

use leptos::prelude::*;

use super::band_section::BandSection;
use super::panel_foot::PanelFoot;
use super::{BAND_META, rack_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RackPanel() -> impl IntoView {
  let bands = (0..BAND_META.len())
    .map(|index| view! { <BandSection index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ws-rack"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ws-rack-panel")
      meta=TextValue::from(Signal::derive(rack_meta_text))
    >
      <div class="md-ws-bands">{bands}</div>
      <PanelFoot>{move || t("knowledge.ws-rack-foot")}</PanelFoot>
    </ModernPanel>
  }
}
