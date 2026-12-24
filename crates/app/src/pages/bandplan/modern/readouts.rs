//! 页头下方 4 项读数带：15 波段 / 33 模式子段 / 7 题库窗口 / 5 避让段。

use ham_web_core::bandplan::{AVOID_RANGES, BAND_PLANS, MODE_WINDOWS, segment_count};
use leptos::prelude::*;

use super::readout::BpReadout;
use super::{readout_band_note, readout_seg_note};
use crate::i18n::t;
use crate::ui::TextValue;

#[component]
pub(super) fn BpReadouts() -> impl IntoView {
  view! {
    <div class="md-bp-readouts">
      <BpReadout
        value=BAND_PLANS.len()
        label=TextValue::i18n("radio.band")
        note=Signal::derive(readout_band_note)
      />
      <BpReadout
        value=segment_count()
        label=TextValue::i18n("knowledge.bp-readout-seg")
        note=Signal::derive(readout_seg_note)
      />
      <BpReadout
        value=MODE_WINDOWS.len()
        label=TextValue::i18n("knowledge.bp-readout-window")
        note=Signal::derive(|| t("knowledge.bp-readout-windows-note"))
      />
      <BpReadout
        value=AVOID_RANGES.len()
        label=TextValue::i18n("knowledge.bp-readout-avoid")
        note=Signal::derive(|| t("knowledge.bp-readout-avoids-note"))
      />
    </div>
  }
}
