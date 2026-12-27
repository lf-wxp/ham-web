//! 页头下方 4 项读数带：调试流程 / 调试要点 / 原文条目 / 自测。
//!
//! 数字由 `TUNING_STEPS`、`TUNING_TIPS`、`TUNING_TIP_META` 长度、
//! `tuning_record_count()` 与 `topic_quiz::TOPIC_QUIZ_SIZE` 派生。

use ham_web_core::antenna_tuning::{TUNING_STEPS, TUNING_TIPS};
use ham_web_core::topic_quiz::TOPIC_QUIZ_SIZE;
use leptos::prelude::*;

use super::labels::{
  readout_quiz_sub_text, readout_records_sub_text, readout_steps_sub_text, readout_tips_sub_text,
  record_count,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AtReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      TUNING_STEPS.len(),
      "knowledge.dcm-step-count",
      TextValue::i18n("knowledge.at-readout-steps"),
      Signal::derive(readout_steps_sub_text),
    ),
    BandReading::counted(
      TUNING_TIPS.len(),
      "exam.formula-item-count",
      TextValue::i18n("common.tuning-notes"),
      Signal::derive(readout_tips_sub_text),
    ),
    BandReading::counted(
      record_count(),
      "knowledge.wspr-segment-count",
      TextValue::i18n("knowledge.ai-readout-records"),
      Signal::derive(readout_records_sub_text),
    ),
    BandReading::counted(
      TOPIC_QUIZ_SIZE,
      "common.questions",
      TextValue::i18n("knowledge.at-readout-quiz"),
      Signal::derive(readout_quiz_sub_text),
    ),
  ];
  let layout = ReadoutLayout::Measured { compact: false };
  view! { <ModernReadoutBand layout=layout readings=readings /> }
}
