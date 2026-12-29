//! 页头下方 4 项读数带：5 篇评测档案 / 4 台第三方实测 / 3 项指标 / 3 条指标名词。
//!
//! 数字由 `review_counts()` 派生；色序按设计板 `金 → 蓝 → 绿 → 紫`（用共享读数带的
//! `tones` 参数指定，`<1024` 2 × 2）。量词走计数词条（`{} 篇` / `{} 台` / `{} 条`），
//! 小注见 `labels.rs`。

use ham_web_core::rig_reviews::review_counts;
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_glossary_sub, readout_measured_sub, readout_metrics_sub, readout_reviews_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn RvwReadouts() -> impl IntoView {
  let counts = review_counts();
  let readings = [
    BandReading::counted(
      counts.reviews,
      "knowledge.rvw-count-reviews",
      TextValue::i18n("knowledge.rvw-readout-reviews"),
      Signal::derive(readout_reviews_sub),
    ),
    BandReading::new(
      counts.measured,
      TextValue::i18n("knowledge.rvw-state-measured"),
      Signal::derive(readout_measured_sub),
    )
    .with_unit(Signal::derive(move || {
      crate::i18n::t("knowledge.rvw-unit-rig")
    })),
    BandReading::counted(
      counts.metrics,
      "knowledge.rcv-count-metrics",
      TextValue::i18n("knowledge.metrics"),
      Signal::derive(readout_metrics_sub),
    ),
    BandReading::counted(
      counts.glossary,
      "exam.formula-item-count",
      TextValue::i18n("knowledge.rvw-readout-glossary"),
      Signal::derive(readout_glossary_sub),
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
