//! 页头下方 4 项读数带：6 条规划要素 / 3 组规划顺序 / 4 条实践要点 / 3+3 项自测与相关。
//!
//! 数字由 `FARM_FACTORS` 长度、`FARM_GROUPS` 长度、`FARM_TIPS` 长度、`TOPIC_QUIZ_SIZE`
//! 与 `core::related::RELATED['/antenna-farm']` 登记派生。

use ham_web_core::antenna_farm::{FARM_FACTORS, FARM_GROUPS, FARM_TIPS};
use leptos::prelude::*;

use super::labels::{
  quiz_count, readout_after_sub_text, readout_after_unit, readout_factors_sub_text,
  readout_order_sub_text, readout_tips_sub_text, related_count,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AfReadouts() -> impl IntoView {
  let after_value = format!("{}+{}", quiz_count(), related_count());
  let readings = [
    BandReading::counted(
      FARM_FACTORS.len(),
      "exam.formula-item-count",
      TextValue::i18n("common.planning-elements"),
      Signal::derive(readout_factors_sub_text),
    ),
    BandReading::counted(
      FARM_GROUPS.len(),
      "common.group-count",
      TextValue::i18n("knowledge.af-readout-order"),
      Signal::derive(readout_order_sub_text),
    ),
    BandReading::counted(
      FARM_TIPS.len(),
      "exam.formula-item-count",
      TextValue::i18n("common.practical-notes"),
      Signal::derive(readout_tips_sub_text),
    ),
    BandReading::new(
      after_value,
      TextValue::i18n("knowledge.af-readout-after"),
      Signal::derive(readout_after_sub_text),
    )
    .with_unit(Signal::derive(readout_after_unit)),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
