//! 页头下方 4 项读数带：3 类电源 / 13.8V 标称母线 / 4 站稳压概念 / 4 查选用要点。
//!
//! 数字由 `SUPPLY_TYPES`、`SUPPLY_CONCEPTS` 与 `SUPPLY_CHECK_META` 的集合长度派生；母线读数本身
//! 是本地化文本（`13.8V` / `13.8 V` / `13,8 V`），走 `BandReading::live` 随语言切换。色序按设计板
//! `金 → 行动橙 → 蓝 → 绿`，用共享读数带的 `tones` 参数指定；`Inline` 版式把量词与标签合并成
//! `类电源` / `标称母线` / `个稳压概念` / `条选用要点`。

use ham_web_core::power_supply::{SUPPLY_CHECK_META, SUPPLY_CONCEPTS, SUPPLY_TYPES};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{readout_bus_sub, readout_checks_sub, readout_concepts_sub, readout_types_sub};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn PwsReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      SUPPLY_TYPES.len(),
      TextValue::i18n("knowledge.pws-readout-types"),
      Signal::derive(readout_types_sub),
    ),
    BandReading::live(
      TextValue::i18n("knowledge.pw-bus-reading"),
      TextValue::i18n("knowledge.pws-readout-bus"),
      Signal::derive(readout_bus_sub),
    ),
    BandReading::new(
      SUPPLY_CONCEPTS.len(),
      TextValue::i18n("knowledge.pws-readout-concepts"),
      Signal::derive(readout_concepts_sub),
    ),
    BandReading::new(
      SUPPLY_CHECK_META.len(),
      TextValue::i18n("knowledge.pws-readout-checks"),
      Signal::derive(readout_checks_sub),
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
