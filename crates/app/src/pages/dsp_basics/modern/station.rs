//! 一个站：左轨（编号 / 站名与英文 / 速记 / 条数）+ 右侧两列概念卡。

use ham_web_core::dsp_basics::DspStation;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::concept_card::ConceptCard;
use super::{STATION_META, station_count_text};
use crate::i18n::t;

#[component]
pub(super) fn Station(position: usize) -> impl IntoView {
  let station = DspStation::ALL[position];
  let meta = &STATION_META[position];
  let no = format_ordinal(position);
  let station_no = no.clone();
  let indices = station.concept_indices();
  let count = indices.len();
  let name_key = meta.name_key;
  let note_key = meta.note_key;
  let cards = indices
    .iter()
    .map(|&index| view! { <ConceptCard index=index tone=meta.tone /> })
    .collect_view();

  view! {
    <section
      class="md-dsp-station"
      data-station=station_no
      data-tone=meta.tone
      aria-label=move || t(name_key)
    >
      <div class="md-dsp-station-rail">
        <span class="md-dsp-station-no md-mono">{no}</span>
        <h3 class="md-dsp-station-name">
          {move || t(name_key)}
          " "
          <i class="md-mono">{meta.en}</i>
        </h3>
        <p class="md-dsp-station-note">{move || t(note_key)}</p>
        <span class="md-dsp-station-count md-mono">
          {move || station_count_text(count)}
        </span>
      </div>
      <div class="md-dsp-concepts">{cards}</div>
    </section>
  }
}
