//! 页头下方 4 项读数带：21 型 / 6 族 / 6 条 / 55 dB 增益跨度。
//!
//! 数字由 core 表长度与刻度域派生；单位取对应计数词条的复数形式，小注是派生读数。

use ham_web_core::antennas::{
  ANTENNA_FAMILIES, ANTENNA_THEORY, ANTENNAS, GAIN_DOMAIN_HI, GAIN_DOMAIN_LO,
};
use leptos::prelude::*;

use super::{domain_range, readout_families_sub, readout_types_sub};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AnReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      ANTENNAS.len(),
      "knowledge.an-type-count",
      TextValue::i18n("shell.antenna-types"),
      Signal::derive(readout_types_sub),
    ),
    BandReading::counted(
      ANTENNA_FAMILIES.len(),
      "knowledge.an-family-count",
      TextValue::i18n("knowledge.an-readout-family"),
      Signal::derive(readout_families_sub),
    ),
    BandReading::counted(
      ANTENNA_THEORY.len(),
      "exam.formula-item-count",
      TextValue::i18n("knowledge.an-readout-theory"),
      TextValue::i18n("knowledge.an-readout-theory-sub"),
    ),
    BandReading::new(
      GAIN_DOMAIN_HI - GAIN_DOMAIN_LO,
      TextValue::i18n("knowledge.an-readout-span"),
      Signal::derive(domain_range),
    )
    .with_unit("dB"),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
