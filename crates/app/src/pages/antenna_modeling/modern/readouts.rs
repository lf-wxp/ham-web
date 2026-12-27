//! 页头下方 4 项读数带：常用软件 / 归一化方向图 / 尺寸估算器 / 使用要点。
//!
//! 数字由 `MODELING_SOFTWARE`、`MODELING_PATTERN_META`、`MODELING_CALC_META` 与
//! `MODELING_TIPS` 的长度派生；小注里的数量同样由这些集合派生。

use ham_web_core::antenna_modeling::{
  MODELING_CALC_META, MODELING_PATTERN_META, MODELING_SOFTWARE, MODELING_TIPS,
};
use leptos::prelude::*;

use super::labels::{readout_patterns_sub_text, readout_software_sub_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AmtReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      MODELING_SOFTWARE.len(),
      "knowledge.amt-unit-software",
      TextValue::i18n("radio.common-software"),
      Signal::derive(readout_software_sub_text),
    ),
    BandReading::counted(
      MODELING_PATTERN_META.len(),
      "knowledge.an-type-count",
      TextValue::i18n("knowledge.amt-readout-patterns"),
      Signal::derive(readout_patterns_sub_text),
    ),
    BandReading::counted(
      MODELING_CALC_META.len(),
      "log.entry",
      TextValue::i18n("knowledge.amt-readout-calculators"),
      Signal::derive(move || t("knowledge.amt-readout-calculators-sub")),
    ),
    BandReading::counted(
      MODELING_TIPS.len(),
      "exam.formula-item-count",
      TextValue::i18n("radio.usage-notes"),
      Signal::derive(move || t("knowledge.amt-readout-tips-sub")),
    ),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
