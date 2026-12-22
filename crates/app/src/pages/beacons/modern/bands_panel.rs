//! 03 波段与频率 / BANDS：5 列波段尺（`01 / 20m / 14.100 MHz`），顺序照
//! `BEACON_BANDS`（20m → 10m）；只列可调谐频率，不判定当前所在波段。

use ham_web_core::beacons::BEACON_BANDS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::bands_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BcBands() -> impl IntoView {
  let bands = BEACON_BANDS
    .iter()
    .enumerate()
    .map(|(index, &(band, freq))| {
      let no = format_ordinal(index);
      let freq = format!("{freq:.3}");
      view! {
        <li class="md-bc-band">
          <span class="md-bc-band-no md-mono">{no}</span>
          <span class="md-bc-band-name md-mono">{band}</span>
          <span class="md-bc-band-freq">
            <b class="md-mono">{freq}</b>
            <i class="md-mono">"MHz"</i>
          </span>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bc-bands"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bc-bands-title"
      aria_labelledby="md-bc-bands-title"
      title=TextValue::i18n("knowledge.bc-bands-title")
      meta=TextValue::from(Signal::derive(bands_meta_text))
    >
      <ol class="md-bc-band-list">{bands}</ol>
      <ModernPanelFoot class="md-bc-panel-foot">
        {move || t("knowledge.bc-bands-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
