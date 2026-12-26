//! 页头下方 4 项读数带：15 波段 / 33 模式子段 / 7 题库窗口 / 5 避让段。

use ham_web_core::bandplan::{AVOID_RANGES, BAND_PLANS, MODE_WINDOWS, segment_count};
use leptos::prelude::*;

use super::{readout_band_note, readout_seg_note};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn BpReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      BAND_PLANS.len(),
      TextValue::i18n("radio.band"),
      Signal::derive(readout_band_note),
    ),
    BandReading::new(
      segment_count(),
      TextValue::i18n("knowledge.bp-readout-seg"),
      Signal::derive(readout_seg_note),
    ),
    BandReading::new(
      MODE_WINDOWS.len(),
      TextValue::i18n("knowledge.bp-readout-window"),
      TextValue::i18n("knowledge.bp-readout-windows-note"),
    ),
    BandReading::new(
      AVOID_RANGES.len(),
      TextValue::i18n("knowledge.bp-readout-avoid"),
      TextValue::i18n("knowledge.bp-readout-avoids-note"),
    ),
  ];
  view! { <ModernReadoutBand layout=ReadoutLayout::LabelFirst readings=readings /> }
}
