//! 空带总账的一行：带号 / 名称 / 波长 / 频段名称与缩写 / 频段范围 / 无划分列。
//! 窄屏把头行收起，由 `data-label` 提供列名。

use ham_web_core::bands::BANDS;
use leptos::prelude::*;

use super::translated;
use crate::i18n::t;

#[component]
pub(super) fn EmptyRow(band_index: usize) -> impl IntoView {
  let band = &BANDS[band_index];
  let mw = band.microwave.then(|| {
    view! { <i class="md-bd-mw">{move || t("knowledge.microwave")}</i> }
  });
  view! {
    <div class="md-bd-erow" role="row">
      <span
        class="md-bd-eno md-mono"
        role="cell"
        data-label=move || t("radio.reference")
      >
        {band.number}
      </span>
      <span class="md-bd-ename" role="cell" data-label=move || t("radio.band-name")>
        <b>{translated(band.name)}</b>
        {mw}
      </span>
      <span
        class="md-mono"
        role="cell"
        data-label=move || t("radio.wavelength-range")
      >
        {translated(band.wavelength)}
      </span>
      <span role="cell" data-label=move || t("radio.frequency-band-name")>
        {translated(band.freq_name)}
        " "
        <b class="md-mono">{translated(band.freq_abbr)}</b>
      </span>
      <span class="md-mono" role="cell" data-label=move || t("radio.band-range")>
        {translated(band.freq_range)}
      </span>
      <span
        class="md-bd-ealloc"
        role="cell"
        data-label=move || t("knowledge.bd-empty-alloc")
      >
        <i aria-hidden="true">"—"</i>
        " "
        {move || t("knowledge.no-amateur-allocation")}
      </span>
    </div>
  }
}
