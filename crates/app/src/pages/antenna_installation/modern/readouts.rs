//! 页头下方 4 项读数带：3 种支撑 / 4 条要点 / 7 条原文条目 / 3 条相关主题。
//!
//! 数字由 `SUPPORT_TYPES` 长度、`INSTALL_TIPS` 长度、`install_record_count()` 与
//! `core::related::RELATED['/antenna-installation']` 登记派生。

use ham_web_core::antenna_installation::{INSTALL_TIPS, SUPPORT_TYPES};
use leptos::prelude::*;

use super::labels::{
  readout_records_sub_text, readout_supports_sub_text, readout_tips_sub_text, record_count,
  related_count, related_sub_text,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AiReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      SUPPORT_TYPES.len(),
      "knowledge.dm-kind-count",
      TextValue::i18n("common.support-methods"),
      Signal::derive(readout_supports_sub_text),
    ),
    BandReading::counted(
      INSTALL_TIPS.len(),
      "exam.formula-item-count",
      TextValue::i18n("common.erection-notes"),
      Signal::derive(readout_tips_sub_text),
    ),
    BandReading::counted(
      record_count(),
      "exam.formula-item-count",
      TextValue::i18n("knowledge.ai-readout-records"),
      Signal::derive(readout_records_sub_text),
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
