//! 卫星架的一个频段段：段头（频段徽标 / 标题 / 一行说明 / 颗数）→ 频点尺 → 卫星行。
//!
//! 段里的卫星只按 `freq` 数值归组，保持 `WEATHER_SATS` 原顺序；轴与行内轨道共用
//! `WeatherSatBand` 的刻度。

use leptos::prelude::*;

use super::sat_row::SatRow;
use super::{BAND_META, band_indexes, sat_unit_text};
use crate::i18n::t;
use crate::kit_modern::left_style;

#[component]
pub(super) fn BandSection(index: usize) -> impl IntoView {
  let meta = &BAND_META[index];
  let band = meta.band;
  let title_key = meta.title_key;
  let hint_key = meta.hint_key;
  let indexes = band_indexes(band);
  let count = indexes.len();
  let band_id = format!("md-ws-band-{}", band.key());
  let ticks = band
    .ticks()
    .iter()
    .map(|&(label, pct)| {
      view! {
        <i class="md-ws-axis-tick" style=left_style(pct)>
          <span>{label}</span>
        </i>
      }
    })
    .collect_view();
  let rows = indexes
    .into_iter()
    .map(|sat_index| view! { <SatRow index=sat_index band_index=index /> })
    .collect_view();

  view! {
    <section
      class="md-ws-band"
      data-band=band.key()
      aria-labelledby=band_id.clone()
    >
      <div class="md-ws-band-head">
        <span class="md-ws-band-tag md-mono">{band.label()}</span>
        <div class="md-ws-band-title">
          <h3 id=band_id.clone()>{move || t(title_key)}</h3>
          <p>{move || t(hint_key)}</p>
        </div>
        <span class="md-ws-band-count md-mono">{move || sat_unit_text(count)}</span>
      </div>
      <div class="md-ws-axis-row" aria-hidden="true">
        <div class="md-ws-axis">{ticks}</div>
      </div>
      <div class="md-ws-sats">{rows}</div>
    </section>
  }
}
