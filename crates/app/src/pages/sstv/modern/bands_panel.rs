//! 波段梯面板：5 行常用频率（波段徽标 + 频率 + 侧带 chip）+ 读图提示。

use ham_web_core::sstv::SSTV_FREQS;
use leptos::prelude::*;

use super::band_row::BandRow;
use super::bands_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandsPanel() -> impl IntoView {
  let rows = (0..SSTV_FREQS.len())
    .map(|index| view! { <BandRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sv-bands"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rt-bands-panel")
      meta=TextValue::from(Signal::derive(bands_meta_text))
    >
      <div class="md-sv-band-list">{rows}</div>
      <PanelFoot>{move || t("knowledge.rt-bands-foot")}</PanelFoot>
    </ModernPanel>
  }
}
