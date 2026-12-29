//! 页头下方 4 项读数：23 台机型 / 8 条按用途推荐 / 8 台有接收机实测 / 4 台并排上限。
//!
//! 数字由 `gear_counts()` 与 `MAX_COMPARE` 派生；色序按设计板 `行动橙 → 蓝 → 绿 → 金`
//! （共享读数带的 `tones` 参数，`<1024` 2 × 2）。量词「台」复用 `knowledge.rvw-unit-rig`
//! （三格计数恒大于 1，与机型评测页同一量词）；「条」复用 `exam.formula-item-count`。

use ham_web_core::gear::{MAX_COMPARE, gear_counts};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{readout_limit_sub, readout_models_sub, readout_picks_sub, readout_rx_sub};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn GearReadouts() -> impl IntoView {
  let counts = gear_counts();
  let rig_unit = Signal::derive(move || t("knowledge.rvw-unit-rig"));
  let readings = [
    BandReading::new(
      counts.models,
      TextValue::i18n("knowledge.gear-readout-models"),
      Signal::derive(readout_models_sub),
    )
    .with_unit(rig_unit),
    BandReading::counted(
      counts.picks,
      "exam.formula-item-count",
      TextValue::i18n("knowledge.recommendations-by-use"),
      Signal::derive(readout_picks_sub),
    ),
    BandReading::new(
      counts.rx,
      TextValue::i18n("knowledge.gear-readout-rx"),
      Signal::derive(readout_rx_sub),
    )
    .with_unit(rig_unit),
    BandReading::new(
      MAX_COMPARE,
      TextValue::i18n("knowledge.gear-readout-limit"),
      Signal::derive(readout_limit_sub),
    )
    .with_unit(rig_unit),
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
