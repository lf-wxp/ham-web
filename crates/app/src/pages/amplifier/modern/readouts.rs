//! 页头下方 4 项读数带：5 个核心概念 / 4 条使用要点 / 14 段文字 / 6 条自测与相关。
//!
//! 数字由 `PA_CONCEPTS`、`PA_TIPS`、`pa_segment_count()`、`TOPIC_QUIZ_SIZE` 与
//! `core::related::RELATED['/amplifier']` 登记派生；色序按设计板 `行动橙 → 绿 → 金 → 紫`
//! （用共享读数带的 `tones` 参数指定，`<1024` 2 × 2）。量词并进标签词条（与 `/transceiver`
//! 同口径），小注见 `labels.rs`。

use ham_web_core::amplifier::{PA_CONCEPTS, PA_TIPS, pa_segment_count};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_concepts_sub, readout_shell_sub, readout_strings_sub, readout_tips_sub, shell_item_count,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AmpReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      PA_CONCEPTS.len(),
      TextValue::i18n("knowledge.trx-readout-concepts"),
      Signal::derive(readout_concepts_sub),
    ),
    BandReading::new(
      PA_TIPS.len(),
      TextValue::i18n("knowledge.amp-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      pa_segment_count(),
      TextValue::i18n("knowledge.bn-readout-segments"),
      Signal::derive(readout_strings_sub),
    ),
    BandReading::new(
      shell_item_count(),
      TextValue::i18n("knowledge.af-readout-after"),
      Signal::derive(readout_shell_sub),
    ),
  ];
  view! {
    <ModernReadoutBand
      layout=ReadoutLayout::Inline
      tones=Some(READOUT_TONES)
      readings=readings
    />
  }
}
