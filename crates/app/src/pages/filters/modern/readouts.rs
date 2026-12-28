//! 页头下方 4 项读数带：6 种器件 / 4 条选用要点 / 22 段原文 / 6 条自测与相关。
//!
//! 数字由 `FILTER_TYPES`、`FILTER_TIPS`、`filter_segment_count()`、`TOPIC_QUIZ_SIZE` 与
//! `core::related::RELATED['/filters']` 登记派生；色序按设计板 `蓝 → 绿 → 金 → 紫`
//! （用共享读数带的 `tones` 参数指定，`<720` 2 × 2、`<480` 数字 22px）。

use ham_web_core::filters::{FILTER_TIPS, FILTER_TYPES, filter_segment_count};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_shell_sub, readout_source_sub, readout_tips_sub, readout_types_sub, shell_item_count,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn FltReadouts() -> impl IntoView {
  let readings = [
    BandReading::counted(
      FILTER_TYPES.len(),
      "knowledge.dm-kind-count",
      TextValue::i18n("tools.component-type"),
      Signal::derive(readout_types_sub),
    ),
    BandReading::counted(
      FILTER_TIPS.len(),
      "exam.formula-item-count",
      TextValue::i18n("tools.selection-notes"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::counted(
      filter_segment_count(),
      "knowledge.wspr-segment-count",
      TextValue::i18n("knowledge.ai-readout-records"),
      Signal::derive(readout_source_sub),
    ),
    BandReading::counted(
      shell_item_count(),
      "exam.formula-item-count",
      TextValue::i18n("knowledge.af-readout-after"),
      Signal::derive(readout_shell_sub),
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
