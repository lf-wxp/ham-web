//! 页头下方 4 项读数带：14 波段 / 40 业余业务频段 / 24 可供卫星业余业务 / 24 脚注。
//!
//! 标签沿用像素风统计卡词条，数字由 `BANDS` 长度与派生计数给出，小注为派生读数。

use ham_web_core::bands::{BANDS, FOOTNOTES, allocation_count, satellite_count};
use leptos::prelude::*;

use super::readout::BdReadout;
use super::{readout_alloc_note, readout_band_note, readout_sat_note};
use crate::i18n::t;
use crate::ui::TextValue;

#[component]
pub(super) fn BdReadouts() -> impl IntoView {
  view! {
    <div class="md-bd-readouts">
      <BdReadout
        value=BANDS.len()
        label=TextValue::i18n("radio.band")
        note=Signal::derive(readout_band_note)
      />
      <BdReadout
        value=allocation_count()
        label=TextValue::i18n("knowledge.amateur-bands")
        note=Signal::derive(readout_alloc_note)
      />
      <BdReadout
        value=satellite_count()
        label=TextValue::i18n("knowledge.also-available-to-the")
        note=Signal::derive(readout_sat_note)
      />
      <BdReadout
        value=FOOTNOTES.len()
        label=TextValue::i18n("radio.footnote")
        note=Signal::derive(|| t("knowledge.bd-readout-note-note"))
      />
    </div>
  }
}
