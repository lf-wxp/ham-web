//! 页头下方 4 项读数带：21 型 / 6 族 / 6 条 / 55 dB 增益跨度。
//!
//! 数字由 core 表长度与刻度域派生；单位取对应计数词条的复数形式，小注是派生读数。

use ham_web_core::antennas::{
  ANTENNA_FAMILIES, ANTENNA_THEORY, ANTENNAS, GAIN_DOMAIN_HI, GAIN_DOMAIN_LO,
};
use leptos::prelude::*;

use super::readout::AnReadout;
use super::{count_unit, domain_range, readout_families_sub, readout_types_sub};
use crate::i18n::t;
use crate::ui::TextValue;

#[component]
pub(super) fn AnReadouts() -> impl IntoView {
  let span = (GAIN_DOMAIN_HI - GAIN_DOMAIN_LO).round() as usize;
  view! {
    <div class="md-an-readouts">
      <AnReadout
        value=ANTENNAS.len()
        unit=TextValue::from(Signal::derive(|| {
          count_unit("knowledge.an-type-count", ANTENNAS.len())
        }))
        label=TextValue::i18n("shell.antenna-types")
        note=Signal::derive(readout_types_sub)
      />
      <AnReadout
        value=ANTENNA_FAMILIES.len()
        unit=TextValue::from(Signal::derive(|| {
          count_unit("knowledge.an-family-count", ANTENNA_FAMILIES.len())
        }))
        label=TextValue::i18n("knowledge.an-readout-family")
        note=Signal::derive(readout_families_sub)
      />
      <AnReadout
        value=ANTENNA_THEORY.len()
        unit=TextValue::from(Signal::derive(|| {
          count_unit("exam.formula-item-count", ANTENNA_THEORY.len())
        }))
        label=TextValue::i18n("knowledge.an-readout-theory")
        note=Signal::derive(|| t("knowledge.an-readout-theory-sub"))
      />
      <AnReadout
        value=span
        unit=TextValue::from(String::from("dB"))
        label=TextValue::i18n("knowledge.an-readout-span")
        note=Signal::derive(domain_range)
      />
    </div>
  }
}
