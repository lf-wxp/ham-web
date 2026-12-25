//! 页头下方 4 项读数带：4 概念 / 5 型式 / 4 要点 / 每倍 +3 dB。
//!
//! 数字由 core 表长度与每倍增益常量派生；单位取对应计数词条的复数形式，小注是读者提示。

use ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TIPS, ARRAY_TYPES};
use leptos::prelude::*;

use super::readout::AaReadout;
use super::{count_unit, per_double_value, readout_types_sub};
use crate::ui::TextValue;

#[component]
pub(super) fn AaReadouts() -> impl IntoView {
  view! {
    <div class="md-aa-readouts">
      <AaReadout
        value=TextValue::from(ARRAY_CONCEPTS.len().to_string())
        unit=TextValue::from(Signal::derive(|| {
          count_unit("exam.formula-item-count", ARRAY_CONCEPTS.len())
        }))
        label=TextValue::i18n("radio.key-concepts-heading")
        sub=TextValue::i18n("knowledge.aa-readout-concepts-sub")
      />
      <AaReadout
        value=TextValue::from(ARRAY_TYPES.len().to_string())
        unit=TextValue::from(Signal::derive(|| {
          count_unit("knowledge.an-type-count", ARRAY_TYPES.len())
        }))
        label=TextValue::i18n("knowledge.aa-readout-types")
        sub=TextValue::from(Signal::derive(readout_types_sub))
      />
      <AaReadout
        value=TextValue::from(ARRAY_TIPS.len().to_string())
        unit=TextValue::from(Signal::derive(|| {
          count_unit("exam.formula-item-count", ARRAY_TIPS.len())
        }))
        label=TextValue::i18n("common.design-notes")
        sub=TextValue::i18n("knowledge.aa-readout-tips-sub")
      />
      <AaReadout
        value=TextValue::from(per_double_value())
        unit=TextValue::from(String::from("dB"))
        label=TextValue::i18n("knowledge.aa-readout-per-double")
        sub=TextValue::i18n("knowledge.aa-readout-per-double-sub")
      />
    </div>
  }
}
