//! 页头下方 4 项读数带：6 项接收指标 / 4 个核心概念 / 4 条选购要点 / 30 段文字。
//!
//! 数字由 `RECEIVER_METRICS`、`TRANSCEIVER_CONCEPTS`、`BUYING_TIPS` 与
//! `transceiver_segment_count()` 的集合长度派生；色序按设计板 `蓝 → 行动橙 → 绿 → 紫`
//! （用共享读数带的 `tones` 参数指定，`<1024` 2 × 2）。量词并进标签词条（与 `/power-supply`
//! 同口径），小注见 `labels.rs`。

use ham_web_core::transceiver::{
  BUYING_TIPS, RECEIVER_METRICS, TRANSCEIVER_CONCEPTS, transceiver_segment_count,
};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_concepts_sub, readout_metrics_sub, readout_strings_sub, readout_tips_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn TrxReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      RECEIVER_METRICS.len(),
      TextValue::i18n("knowledge.trx-readout-metrics"),
      Signal::derive(readout_metrics_sub),
    ),
    BandReading::new(
      TRANSCEIVER_CONCEPTS.len(),
      TextValue::i18n("knowledge.trx-readout-concepts"),
      Signal::derive(readout_concepts_sub),
    ),
    BandReading::new(
      BUYING_TIPS.len(),
      TextValue::i18n("knowledge.trx-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      transceiver_segment_count(),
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
