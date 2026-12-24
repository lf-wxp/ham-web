//! 正册里的一个波段块：带号 / 带名 / 英文缩写 / 带级字段 / 划分条数 + 带内位置轨 +
//! 划分行清单。

use ham_web_core::bands::BANDS;
use leptos::prelude::*;

use super::alloc_row::AllocRow;
use super::occupancy_rail::OccupancyRail;
use super::{band_alloc_suffix, sat_total_text, translated};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn BandGroup(
  band_index: usize,
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let band = &BANDS[band_index];
  let count = band.allocations.len();
  let sat = band.satellite_allocation_count();
  let number = band.number.to_string();
  let heading = move || {
    tf(
      "knowledge.bd-band-heading",
      &[&number, &kt_tracked(band.name)],
    )
  };
  let title_id = format!("md-bd-band-{}-title", band.number);
  let section_labelled_by = title_id.clone();
  let list_labelled_by = title_id.clone();
  let sat_text = (sat > 0).then(|| view! { <i class="md-mono">{move || sat_total_text(sat)}</i> });
  let allocs = (0..count)
    .map(|alloc_index| {
      view! {
        <AllocRow
          band_index=band_index
          alloc_index=alloc_index
          active=active
          jump=jump
        />
      }
    })
    .collect_view();
  let en_text = move || {
    let abbr = kt_tracked(band.freq_abbr);
    if band.microwave {
      format!("{abbr} · {}", t("knowledge.microwave"))
    } else {
      abbr
    }
  };
  let alloc_suffix = move || band_alloc_suffix(count);

  view! {
    <section class="md-bd-group" aria-labelledby=section_labelled_by>
      <header class="md-bd-group-head">
        <div class="md-bd-group-id">
          <span class="md-bd-group-no md-mono" aria-hidden="true">{band.number}</span>
          <div class="md-bd-group-name">
            <h3 id=title_id aria-label=heading>{translated(band.name)}</h3>
            <span class="md-bd-group-en md-mono">{en_text}</span>
          </div>
        </div>
        <div class="md-bd-facts">
          <span>
            <i>{move || t("radio.wavelength-range")}</i>
            <b class="md-mono">{translated(band.wavelength)}</b>
          </span>
          <span>
            <i>{move || t("radio.frequency-band-name")}</i>
            <b>{translated(band.freq_name)}</b>
            <b class="md-mono">{translated(band.freq_abbr)}</b>
          </span>
          <span>
            <i>{move || t("radio.band-range")}</i>
            <b class="md-mono">{translated(band.freq_range)}</b>
          </span>
        </div>
        <div class="md-bd-group-count">
          <b class="md-mono">{count}</b>
          <span>{alloc_suffix}</span>
          {sat_text}
        </div>
        <OccupancyRail band_index=band_index />
      </header>
      <ol class="md-bd-allocs" aria-labelledby=list_labelled_by>
        {allocs}
      </ol>
    </section>
  }
}
