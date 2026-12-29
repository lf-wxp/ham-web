//! 页头下方 4 项读数带：6 项指标 / 7 条噪声基础 / 4 条改善要点 / 36 段文字。
//!
//! 数字由 `RECEIVER_METRICS`、`NOISE_BASICS`、`RECEIVER_TIPS` 与
//! `receiver_segment_count()` 的集合长度派生；色序按设计板 `蓝 → 行动橙 → 绿 → 紫`
//! （用共享读数带的 `tones` 参数指定，`<1024` 2 × 2）。量词并进标签词条（与 `/transceiver`
//! 同口径），小注见 `labels.rs`。

use ham_web_core::receiver::{
  NOISE_BASICS, RECEIVER_METRICS, RECEIVER_TIPS, receiver_segment_count,
};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_metrics_sub, readout_noise_sub, readout_strings_sub, readout_tips_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn RcvReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      RECEIVER_METRICS.len(),
      TextValue::i18n("knowledge.rcv-readout-metrics"),
      Signal::derive(readout_metrics_sub),
    ),
    BandReading::new(
      NOISE_BASICS.len(),
      TextValue::i18n("knowledge.rcv-readout-noise"),
      Signal::derive(readout_noise_sub),
    ),
    BandReading::new(
      RECEIVER_TIPS.len(),
      TextValue::i18n("knowledge.rcv-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      receiver_segment_count(),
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
