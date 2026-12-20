//! 波段梯的一行：左侧刻度点 + 波段徽标 + 频率读数（40m 带「中国」小标签）+ 用途原文。
//!
//! 波段徽标与「中国」括注来自 `ham_web_core::rtty::RTTY_FREQS` 的原文，不看译文，
//! 三语下徽标都保持 `80m`…`10m`、中国标注都指向同一条 40m 频点。

use ham_web_core::rtty::{RTTY_FREQS, band_badge, freq_is_china};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn BandRow(index: usize) -> impl IntoView {
  let (freq, usage) = RTTY_FREQS[index];
  let band = band_badge(usage);
  let china = freq_is_china(usage);

  view! {
    <article class="md-rt-band" data-band=band data-cn=flag_attr(china)>
      <span class="md-rt-band-dot" aria-hidden="true"></span>
      <span class="md-rt-band-badge md-mono">{band}</span>
      <div class="md-rt-band-head">
        <span class="md-rt-band-freq md-mono">{move || kt_tracked(freq)}</span>
        {china
          .then(|| {
            view! { <span class="md-rt-band-flag">{move || t("radio.china")}</span> }
          })}
      </div>
      <p class="md-rt-band-text">{move || kt_tracked(usage)}</p>
    </article>
  }
}
