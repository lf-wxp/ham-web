//! 一张频段执照卡：序号 + 频段范围与单位 + 执照徽标 → 法律身份与「功率 / 适用」→
//! 完整原文。频段、法律身份与说明逐字照录 `LORA_COMPLIANCE`。

use ham_web_core::lora_knowledge::{LORA_COMPLIANCE, LoraLicense, band_parts};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{BAND_POWER_KEYS, license_key, license_tone};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BandCard(index: usize, license: LoraLicense) -> impl IntoView {
  let (range, unit) = band_parts(LORA_COMPLIANCE[index].0);
  let identity = LORA_COMPLIANCE[index].1;
  let desc = LORA_COMPLIANCE[index].2;
  let tone = license_tone(license);
  let license_text_key = license_key(license);
  let power_key = BAND_POWER_KEYS[index];

  view! {
    <article class="md-lor-band" data-tone=tone>
      <header class="md-lor-band-head">
        <span class="md-lor-band-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <span class="md-lor-band-range md-mono">
          <b>{range}</b>
          <i>{unit}</i>
        </span>
        <span class="md-lor-band-license" data-tone=tone>
          {move || t(license_text_key)}
        </span>
      </header>
      <div class="md-lor-band-meta">
        <span class="md-lor-band-identity">{move || kt_tracked(identity)}</span>
        <span class="md-lor-band-power">
          <i>{move || t("knowledge.lor-band-power-label")}</i>
          {move || t(power_key)}
        </span>
      </div>
      <p class="md-lor-band-text">{move || kt_tracked(desc)}</p>
    </article>
  }
}
