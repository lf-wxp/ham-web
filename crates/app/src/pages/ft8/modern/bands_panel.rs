//! 频段尺面板：11 个频点按升序竖排两列（左列读完再读右列），6m / 2m 标 VHF。

use ham_web_core::ft8::FT8_FREQS;
use leptos::prelude::*;

use super::band_row::BandRow;
use super::panel_foot::PanelFoot;
use super::{band_split, bands_foot_text, bands_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandsPanel() -> impl IntoView {
  let split = band_split();
  let left = (0..split)
    .map(|index| view! { <BandRow index=index /> })
    .collect_view();
  let right = (split..FT8_FREQS.len())
    .map(|index| view! { <BandRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ft8-bands"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ft8-bands-panel")
      meta=TextValue::from(Signal::derive(bands_meta_text))
    >
      <div class="md-ft8-bands-head">
        <span class="md-ft8-bands-title">
          {move || t("knowledge.standard-frequencies-usb")}
        </span>
        <span class="md-ft8-bands-flag md-mono">{move || t("knowledge.ft8-usb")}</span>
      </div>
      <div class="md-ft8-band-cols">
        <div class="md-ft8-ladder">{left}</div>
        <div class="md-ft8-ladder">{right}</div>
      </div>
      <div class="md-ft8-band-foot">
        <span class="md-ft8-vhf-mark md-mono">{move || t("knowledge.ft8-vhf-mark")}</span>
        <span>{move || t("knowledge.ft8-band-foot")}</span>
      </div>
      <PanelFoot>{move || bands_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
