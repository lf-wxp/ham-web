//! 页头下方 4 项读数带：4 概念 / 5 型式 / 4 要点 / 每倍 +3 dB。
//!
//! 数字由 core 表长度与每倍增益常量派生；单位取对应计数词条的复数形式，小注是读者提示。

use ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TIPS, ARRAY_TYPES};
use leptos::prelude::*;

use super::{per_double_value, readout_types_sub};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AaReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      ARRAY_CONCEPTS.len(),
      "exam.formula-item-count",
      TextValue::i18n("radio.key-concepts-heading"),
      TextValue::i18n("knowledge.aa-readout-concepts-sub"),
    ),
    BandReading::counted(
      ARRAY_TYPES.len(),
      "knowledge.an-type-count",
      TextValue::i18n("knowledge.aa-readout-types"),
      Signal::derive(readout_types_sub),
    ),
    BandReading::counted(
      ARRAY_TIPS.len(),
      "exam.formula-item-count",
      TextValue::i18n("common.design-notes"),
      TextValue::i18n("knowledge.aa-readout-tips-sub"),
    ),
    BandReading::new(
      per_double_value(),
      TextValue::i18n("knowledge.aa-readout-per-double"),
      TextValue::i18n("knowledge.aa-readout-per-double-sub"),
    )
    .with_unit("dB"),
  ];
  let layout = ReadoutLayout::Measured { compact: true };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
