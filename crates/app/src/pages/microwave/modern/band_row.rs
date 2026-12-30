//! 01 的一行波段：编号 + 大号波长 + 英文微标签｜名称 + 频率 + 说明 + 摘词。
//!
//! 名称 / 频率 / 说明经 `kt_tracked` 走知识库词典；编号、色相、波长短名、英文微标签与
//! 摘词来自 `MW_BAND_META` 并映射到三语词条。左侧 2px 色条区分三段，不补增益或口径。

use ham_web_core::microwave::{MICROWAVE_BANDS, MW_BAND_META};
use leptos::prelude::*;

use super::labels::band_chip_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MwBandRow(index: usize) -> impl IntoView {
  let (name, freq, desc) = MICROWAVE_BANDS[index];
  let meta = MW_BAND_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let wave = meta.wave;
  let wave_en = meta.wave_en;
  let chips = meta
    .chips
    .iter()
    .map(|chip| {
      let key = band_chip_key(chip);
      view! { <span class="md-mw-ch">{move || t(key)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-mw-band" data-tone=tone data-no=no>
      <div class="md-mw-band-wave">
        <span class="md-mw-band-no md-mono" aria-hidden="true">{no}</span>
        <b class="md-mw-band-wave-name md-mono">{wave}</b>
        <i class="md-mw-band-wave-en md-mono" aria-hidden="true">{wave_en}</i>
      </div>
      <div class="md-mw-band-main">
        <div class="md-mw-band-top">
          <b class="md-mw-band-name">{move || kt_tracked(name)}</b>
          <span class="md-mw-band-freq md-mono">{move || kt_tracked(freq)}</span>
        </div>
        <p class="md-mw-band-desc">{move || kt_tracked(desc)}</p>
        <div class="md-mw-band-keys">{chips}</div>
      </div>
    </article>
  }
}
