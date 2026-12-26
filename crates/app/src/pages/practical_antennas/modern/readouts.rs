//! 页头下方 4 项读数带：4 概念 / 5 方案 / 2 模型 / 4 条要点。
//!
//! 数字由 `PRACTICAL_NOTES`、`PRACTICAL_ROWS`、`practical_model_count()` 与
//! `PRACTICAL_TIPS_META` 的长度派生。

use ham_web_core::practical_antennas::{
  PRACTICAL_NOTES, PRACTICAL_ROWS, PRACTICAL_TIPS_META, practical_model_count,
};
use leptos::prelude::*;

use super::labels::{readout_models_sub_text, readout_rows_sub_text, readout_tips_sub_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn PtReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      PRACTICAL_NOTES.len(),
      "exam.formula-item-count",
      TextValue::i18n("radio.key-concepts-heading"),
      Signal::derive(move || t("knowledge.pt-readout-concepts-sub")),
    ),
    BandReading::counted(
      PRACTICAL_ROWS.len(),
      "log.entry",
      TextValue::i18n("knowledge.pt-readout-rows"),
      Signal::derive(readout_rows_sub_text),
    ),
    BandReading::counted(
      practical_model_count(),
      "log.entry",
      TextValue::i18n("knowledge.pt-readout-models"),
      Signal::derive(readout_models_sub_text),
    ),
    BandReading::counted(
      PRACTICAL_TIPS_META.len(),
      "exam.formula-item-count",
      TextValue::i18n("knowledge.key-points-for-building"),
      Signal::derive(readout_tips_sub_text),
    ),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
