//! 页头下方 4 项读数带：4 条原理 / 4 种数字中继 / 3 套互联网网关 / 1 台查询台。
//!
//! 数字全部由集合长度与接口事实派生（`REPEATER_CONCEPTS` / `DIGITAL_GATEWAYS` /
//! `INTERNET_GATEWAYS` 与一个查询台），色序按设计板 `蓝 → 蓝 → 绿 → 行动色`。

use ham_web_core::repeater::{DIGITAL_GATEWAYS, INTERNET_GATEWAYS, REPEATER_CONCEPTS};
use leptos::prelude::*;

use super::labels::{
  readout_desk_note, readout_digital_note, readout_gateways_note, readout_principles_note,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{
  BandReading, ModernReadoutBand, ReadoutLayout, count_unit,
};
use crate::ui::TextValue;

/// 四格色序：原理蓝 / 数字中继蓝 / 互联网网关绿 / 查询台行动色（设计板 `rpt-readout`）。
const READOUT_TONES: [&str; 4] = ["blue", "blue", "green", "accent"];

#[component]
pub(super) fn RptReadouts() -> impl IntoView {
  let plus_one = 1usize;
  let readings = [
    BandReading::new(
      format!("{:02}", REPEATER_CONCEPTS.len()),
      TextValue::i18n("knowledge.rpt-readout-principles"),
      Signal::derive(readout_principles_note),
    )
    .with_unit(Signal::derive(move || {
      count_unit("exam.formula-item-count", REPEATER_CONCEPTS.len())
    })),
    BandReading::new(
      format!("{:02}", DIGITAL_GATEWAYS.len()),
      TextValue::i18n("knowledge.rpt-readout-digital"),
      Signal::derive(readout_digital_note),
    )
    .with_unit(Signal::derive(move || {
      count_unit("knowledge.dm-kind-count", DIGITAL_GATEWAYS.len())
    })),
    BandReading::new(
      format!("{:02}", INTERNET_GATEWAYS.len()),
      TextValue::i18n("knowledge.rpt-readout-gateways"),
      Signal::derive(readout_gateways_note),
    )
    .with_unit(Signal::derive(move || {
      count_unit("knowledge.rpt-count-sets", INTERNET_GATEWAYS.len())
    })),
    BandReading::new(
      format!("{plus_one:02}"),
      TextValue::i18n("knowledge.rpt-readout-desk"),
      Signal::derive(readout_desk_note),
    )
    .with_unit(Signal::derive(move || t("knowledge.rpt-unit-desk"))),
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
