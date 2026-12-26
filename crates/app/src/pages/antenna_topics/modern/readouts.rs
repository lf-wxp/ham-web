//! 页头下方 4 项读数带：30 概念 / 14 要点 / 74 段文字 / 1 个可载入模型。
//!
//! 数字由 `ATP_TOPICS` 的集合长度与 `atp_*` 派生函数给出，量表与单位走共享读数带。

use ham_web_core::antenna_topics::{atp_concept_count, atp_segment_count, atp_tip_count};
use leptos::prelude::*;

use super::labels::{
  model_count, readout_concepts_sub_text, readout_models_sub_text, readout_segments_sub_text,
  readout_tips_sub_text,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AtpReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      atp_concept_count(),
      "exam.formula-item-count",
      TextValue::i18n("radio.key-concepts-heading"),
      Signal::derive(readout_concepts_sub_text),
    ),
    BandReading::counted(
      atp_tip_count(),
      "exam.formula-item-count",
      TextValue::i18n("radio.operating-tips"),
      Signal::derive(readout_tips_sub_text),
    ),
    BandReading::counted(
      atp_segment_count(),
      "knowledge.wspr-segment-count",
      TextValue::i18n("knowledge.atp-readout-segments"),
      Signal::derive(readout_segments_sub_text),
    ),
    BandReading::counted(
      model_count(),
      "log.entry",
      TextValue::i18n("knowledge.ad-readout-models"),
      Signal::derive(readout_models_sub_text),
    ),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
