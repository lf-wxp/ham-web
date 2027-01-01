//! 一个波段的卡片：波段大字 / 用途与模式 / 条数 + 该波段的频点牌。
//!
//! 波段顺序与频率清单来自 `EMCOMM_BAND_ORDER` / `EMCOMM_FREQ_META`；HF 带 `data-band="HF"`，
//! 通栏后两张频点牌并排（`<720` 改上下）。

use ham_web_core::emcomm::{EMCOMM_FREQ_META, emcomm_band_freq_count};
use leptos::prelude::*;

use super::freq_plate::EmcommFreqPlate;
use super::labels::{band_aria_text, band_count_text, band_use_text, plates_aria_text};

#[component]
pub(super) fn EmcommBandCard(band: &'static str) -> impl IntoView {
  let count = emcomm_band_freq_count(band);
  let plates = EMCOMM_FREQ_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.band == band)
    .map(|(index, _)| view! { <EmcommFreqPlate index=index /> })
    .collect_view();

  view! {
    <section
      class="md-ew-band"
      data-band=band
      aria-label=Signal::derive(move || band_aria_text(band))
    >
      <div class="md-ew-band-head">
        <b class="md-ew-band-id md-mono">{band}</b>
        <span class="md-ew-band-use">{move || band_use_text(band)}</span>
        <i class="md-ew-band-count md-mono">{move || band_count_text(count)}</i>
      </div>
      <div
        class="md-ew-plates"
        role="list"
        aria-label=Signal::derive(move || plates_aria_text(band))
      >
        {plates}
      </div>
    </section>
  }
}
