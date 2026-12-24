//! 02 空带：没有业余业务划分的 7 个带（带 -1–4 与 12）的带级字段总账。

use ham_web_core::bands::{BANDS, empty_bands};
use leptos::prelude::*;

use super::empty_row::EmptyRow;
use super::{band_count_text, empty_intro_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EmptyPanel() -> impl IntoView {
  let rows = BANDS
    .iter()
    .enumerate()
    .filter(|(_, band)| band.allocations.is_empty())
    .map(|(band_index, _)| view! { <EmptyRow band_index=band_index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bd-empty"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bd-empty-title"
      aria_labelledby="md-bd-empty-title"
      title=TextValue::i18n("knowledge.bd-empty-title")
      meta=TextValue::from(Signal::derive(|| band_count_text(empty_bands().count())))
    >
      <p class="md-bd-section-intro">{move || empty_intro_text()}</p>
      <div class="md-bd-etable" role="table" aria-labelledby="md-bd-empty-title">
        <div class="md-bd-ehead" role="row">
          <span role="columnheader">{move || t("radio.reference")}</span>
          <span role="columnheader">{move || t("radio.band-name")}</span>
          <span role="columnheader">{move || t("radio.wavelength-range")}</span>
          <span role="columnheader">{move || t("radio.frequency-band-name")}</span>
          <span role="columnheader">{move || t("radio.band-range")}</span>
          <span role="columnheader">{move || t("knowledge.bd-empty-alloc")}</span>
        </div>
        {rows}
      </div>
    </ModernPanel>
  }
}
