//! 页头下方 4 项读数带：3 个波段 / 3 个核心概念 / 3 条操作要点 / 18 段文字。
//!
//! 数字由 `MICROWAVE_BANDS`、`MICROWAVE_CONCEPTS`、`MICROWAVE_TIPS` 与
//! `mw_segment_count()` 的集合长度派生；色序按设计板 `行动橙 → 金 → 绿 → 紫`
//! （用共享读数带的 `tones` 参数指定，`<720` 2 × 2）。量词并进标签词条（与 `/transceiver`
//! 同口径），小注见 `labels.rs`。

use ham_web_core::microwave::{
  MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS, mw_segment_count,
};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_bands_sub, readout_concepts_sub, readout_strings_sub, readout_tips_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn MwReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      MICROWAVE_BANDS.len(),
      TextValue::i18n("knowledge.bc-stat-bands"),
      Signal::derive(readout_bands_sub),
    ),
    BandReading::new(
      MICROWAVE_CONCEPTS.len(),
      TextValue::i18n("knowledge.trx-readout-concepts"),
      Signal::derive(readout_concepts_sub),
    ),
    BandReading::new(
      MICROWAVE_TIPS.len(),
      TextValue::i18n("knowledge.mw-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      mw_segment_count(),
      TextValue::i18n("knowledge.bn-readout-segments"),
      Signal::derive(readout_strings_sub),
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
