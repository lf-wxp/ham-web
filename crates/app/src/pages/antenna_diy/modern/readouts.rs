//! 页头下方 4 项读数带：4 种经典自制天线 / 4 个可载入模型 / 2 个同源公式 / 3 条相关主题。
//!
//! 数字由 `DIY_ANTENNAS` 长度、`diy_model_count()`、`diy_formula_count()` 与
//! `core::related::RELATED['/antenna-diy']` 登记派生。

use ham_web_core::antenna_diy::{DIY_ANTENNAS, diy_formula_count, diy_model_count};
use leptos::prelude::*;

use super::labels::{
  readout_builds_sub_text, readout_models_sub_text, readout_origin_sub_text, related_count,
  related_sub_text,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AdReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      DIY_ANTENNAS.len(),
      "knowledge.dm-kind-count",
      TextValue::i18n("knowledge.classic-home-built-antennas"),
      Signal::derive(readout_builds_sub_text),
    ),
    BandReading::counted(
      diy_model_count(),
      "log.entry",
      TextValue::i18n("knowledge.ad-readout-models"),
      Signal::derive(readout_models_sub_text),
    ),
    BandReading::counted(
      diy_formula_count(),
      "log.entry",
      TextValue::i18n("knowledge.ad-readout-origin"),
      Signal::derive(readout_origin_sub_text),
    ),
    BandReading::counted(
      related_count(),
      "exam.formula-item-count",
      TextValue::i18n("common.related-topics"),
      Signal::derive(related_sub_text),
    ),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
