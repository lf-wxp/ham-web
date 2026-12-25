//! 页头下方 4 项读数带：7 条馈线 / 7 条概念 / 5 档失配 / 4 条相关。
//!
//! 数字与分类小注由 core 源表长度、分组计数与相关主题登记派生。

use ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH};
use leptos::prelude::*;

use super::{
  concepts_sub_text, lines_sub_text, mismatch_span_text, related_count, related_sub_text,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn FlReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      FEEDLINES.len(),
      TextValue::i18n("knowledge.fl-readout-lines"),
      Signal::derive(lines_sub_text),
    ),
    BandReading::new(
      MATCHING.len(),
      TextValue::i18n("knowledge.fl-readout-concepts"),
      Signal::derive(concepts_sub_text),
    ),
    BandReading::new(
      MISMATCH.len(),
      TextValue::i18n("knowledge.fl-readout-steps"),
      Signal::derive(mismatch_span_text),
    ),
    BandReading::new(
      related_count(),
      TextValue::i18n("knowledge.fl-readout-related"),
      Signal::derive(related_sub_text),
    ),
  ];
  view! { <ModernReadoutBand layout=ReadoutLayout::Inline readings=readings /> }
}
