//! 页头下方 4 项读数带：9 台仪表 / 17 项测量对象 / 3 族台面分区 / 27 段原文。
//!
//! 数字由 `METERS`、`meter_quantities()`、`METER_FAMILIES` 与 `meter_segment_count()`
//! 派生；色序按设计板 `蓝 → 金 → 绿 → 紫`（用共享读数带的 `tones` 参数指定，
//! `<720` 2 × 2、`<480` 数字 22px）。

use ham_web_core::meters::{METER_FAMILIES, METERS, meter_quantities, meter_segment_count};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_families_sub, readout_quantities_sub, readout_strings_sub, readout_units_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn MtrReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      METERS.len(),
      "knowledge.mtr-count-units",
      TextValue::i18n("common.common-meters"),
      Signal::derive(readout_units_sub),
    ),
    BandReading::counted(
      meter_quantities().len(),
      "learning.exam-schedule-count-checks",
      TextValue::i18n("common.what-to-measure"),
      Signal::derive(readout_quantities_sub),
    ),
    BandReading::counted(
      METER_FAMILIES.len(),
      "knowledge.an-family-count",
      TextValue::i18n("knowledge.mtr-readout-families-label"),
      Signal::derive(readout_families_sub),
    ),
    BandReading::counted(
      meter_segment_count(),
      "knowledge.wspr-segment-count",
      TextValue::i18n("knowledge.el-origin-label"),
      Signal::derive(readout_strings_sub),
    ),
  ];
  view! {
    <ModernReadoutBand
      layout=ReadoutLayout::Measured { compact: false }
      tones=Some(READOUT_TONES)
      list_label=TextValue::i18n("knowledge.fl-readout-aria")
      readings=readings
    />
  }
}
