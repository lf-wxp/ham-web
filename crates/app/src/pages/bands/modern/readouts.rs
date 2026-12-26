//! 页头下方 4 项读数带：14 波段 / 40 业余业务频段 / 24 可供卫星业余业务 / 24 脚注。
//!
//! 标签沿用像素风统计卡词条，数字由 `BANDS` 长度与派生计数给出，小注为派生读数。

use ham_web_core::bands::{BANDS, FOOTNOTES, allocation_count, satellite_count};
use leptos::prelude::*;

use super::{readout_alloc_note, readout_band_note, readout_sat_note};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn BdReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      BANDS.len(),
      TextValue::i18n("radio.band"),
      Signal::derive(readout_band_note),
    ),
    BandReading::new(
      allocation_count(),
      TextValue::i18n("knowledge.amateur-bands"),
      Signal::derive(readout_alloc_note),
    ),
    BandReading::new(
      satellite_count(),
      TextValue::i18n("knowledge.also-available-to-the"),
      Signal::derive(readout_sat_note),
    ),
    BandReading::new(
      FOOTNOTES.len(),
      TextValue::i18n("radio.footnote"),
      TextValue::i18n("knowledge.bd-readout-note-note"),
    ),
  ];
  view! { <ModernReadoutBand layout=ReadoutLayout::Large readings=readings /> }
}
