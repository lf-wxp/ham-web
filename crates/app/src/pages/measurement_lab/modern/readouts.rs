//! 页头下方 4 项读数带：2 台演示 / 4 件校准 / 5 条陷阱 / 18 段文字。
//!
//! 数字由 `MEASUREMENT_LAB_DEMOS`、`SOLT_STEPS`、`SWR_PITFALLS` 与
//! `measurement_lab_segment_count()` 派生；色序按设计板 `蓝 → 金 → 行动橙 → 紫`
//! （用共享读数带的 `tones` 参数指定，`<720` 2 × 2、`<480` 数字 22px）。

use ham_web_core::meters::{
  MEASUREMENT_LAB_DEMOS, SOLT_STEPS, SWR_PITFALLS, measurement_lab_segment_count,
};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_demos_sub, readout_pitfalls_sub, readout_standards_sub, readout_strings_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn MlabReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      MEASUREMENT_LAB_DEMOS,
      "knowledge.mlab-unit-demos",
      TextValue::i18n("knowledge.mlab-readout-demos"),
      Signal::derive(readout_demos_sub),
    ),
    BandReading::counted(
      SOLT_STEPS.len(),
      "knowledge.el-group-count",
      TextValue::i18n("knowledge.mlab-readout-standards"),
      Signal::derive(readout_standards_sub),
    ),
    BandReading::counted(
      SWR_PITFALLS.len(),
      "exam.formula-item-count",
      TextValue::i18n("knowledge.mlab-readout-pitfalls"),
      Signal::derive(readout_pitfalls_sub),
    ),
    BandReading::counted(
      measurement_lab_segment_count(),
      "knowledge.wspr-segment-count",
      TextValue::i18n("knowledge.mlab-readout-strings"),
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
