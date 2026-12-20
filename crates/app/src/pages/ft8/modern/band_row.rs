//! 频段尺一行：刻度点 + 波段徽标 + 频率 + 用途原文 + 行号。

use ham_web_core::ft8::{FT8_FREQS, band_badge, freq_is_vhf};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn BandRow(index: usize) -> impl IntoView {
  let (freq, usage) = FT8_FREQS[index];
  let band = band_badge(usage);
  let vhf = freq_is_vhf(freq);
  let no = format_ordinal(index);

  view! {
    <div class="md-ft8-band" data-band=band data-vhf=flag_attr(vhf)>
      <span class="md-ft8-band-dot" aria-hidden="true"></span>
      <span class="md-ft8-band-badge md-mono">{band}</span>
      <div class="md-ft8-band-main">
        <span class="md-ft8-band-freq md-mono">{move || kt_tracked(freq)}</span>
        <span class="md-ft8-band-usage">{move || kt_tracked(usage)}</span>
      </div>
      <span class="md-ft8-band-no md-mono" aria-hidden="true">{no}</span>
    </div>
  }
}
