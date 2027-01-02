//! 页头下方 4 项读数带：本地解析 12 项 · DXCC 前缀库 340 实体 · 参考台账 26 行 ·
//! 分区制式 02 套。数字全部从 core 的集合长度与常量表派生（`lookup_field_count`、
//! `zone::entity_count`、`reference_row_count`、`zone::ZONE_SCHEMES`）。

use leptos::prelude::*;

use super::labels::{ReadoutText, readout_atlas, readout_dxcc, readout_parsed, readout_zones};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

/// 四格色序：本地解析蓝 / DXCC 行动色 / 参考台账金 / 分区制式绿（设计板 `cls-readouts`）。
const READOUT_TONES: [&str; 4] = ["blue", "accent", "gold", "green"];

/// 一格的读数与随语言重算的标签 / 小注：值本身是数字，与语言无关。
fn reading(read: fn() -> ReadoutText) -> BandReading {
  let ReadoutText { value, .. } = read();
  BandReading::new(
    value,
    TextValue::from(Signal::derive(move || read().label)),
    Signal::derive(move || read().note),
  )
}

#[component]
pub(super) fn ClsReadouts() -> impl IntoView {
  let readings = [
    reading(readout_parsed),
    reading(readout_dxcc),
    reading(readout_atlas),
    reading(readout_zones),
  ];
  view! {
    <ModernReadoutBand
      layout=ReadoutLayout::Inline
      tones=Some(READOUT_TONES)
      readings=readings
    />
  }
}
