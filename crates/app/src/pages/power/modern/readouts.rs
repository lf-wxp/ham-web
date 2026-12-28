//! 页头下方 4 项读数带：5 种电池 / 6 条要点 / 13.8V 标准母线 / 4 件应急套。
//!
//! 数字取 `BATTERIES`、`POWER_TIPS`、`POWER_KIT` 的集合长度；母线读数本身是本地化文本
//! （`13.8V` / `13.8 V` / `13,8 V`），走 `BandReading::live` 随语言切换。色序按设计板
//! `蓝 → 橙 → 金 → 绿`，用共享读数带的 `tones` 参数指定；`Inline` 版式把量词与标签
//! 合并成 `种电池` / `条要点` / `标准母线` / `件应急套`。

use ham_web_core::power::{BATTERIES, POWER_KIT, POWER_TIPS};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{readout_batteries_sub, readout_bus_sub, readout_kit_sub, readout_tips_sub};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn PwReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      BATTERIES.len(),
      TextValue::i18n("knowledge.pw-readout-batteries"),
      Signal::derive(readout_batteries_sub),
    ),
    BandReading::new(
      POWER_TIPS.len(),
      TextValue::i18n("knowledge.bn-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::live(
      TextValue::i18n("knowledge.pw-bus-reading"),
      TextValue::i18n("knowledge.pw-readout-bus"),
      Signal::derive(readout_bus_sub),
    ),
    BandReading::new(
      POWER_KIT.len(),
      TextValue::i18n("knowledge.pw-readout-kit"),
      Signal::derive(readout_kit_sub),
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
