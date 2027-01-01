//! 一张频点牌：用途 / 频值 + 单位 / 波段 + 模式（仅 HF）。
//!
//! 频值、单位、波段与模式只复述 `EMCOMM_FREQ_META`；7.050 / 7.060 共用一条原文，
//! 用 `data-long="1"` 降一档字号；VHF / UHF 没有模式就不写，不补 FM、频偏或 CTCSS。

use ham_web_core::emcomm::EMCOMM_FREQ_META;
use leptos::prelude::*;

use super::labels::freq_usage_text;

#[component]
pub(super) fn EmcommFreqPlate(index: usize) -> impl IntoView {
  let meta = EMCOMM_FREQ_META[index];
  let key = meta.key;
  let value = meta.value;
  let unit = meta.unit;
  let band = meta.band;
  let usage = meta.usage;
  let long = meta.long;
  let mode = meta.mode;

  view! {
    <article class="md-ew-plate" data-key=key role="listitem">
      <span class="md-ew-plate-use">{move || freq_usage_text(usage)}</span>
      <div class="md-ew-plate-val" data-long=long.then_some("1")>
        <b class="md-mono">{value}</b>
        <i class="md-mono">{unit}</i>
      </div>
      <div class="md-ew-plate-foot">
        <span class="md-ew-plate-band md-mono">{band}</span>
        {mode.map(|mode| view! { <span class="md-ew-plate-mode md-mono">{mode}</span> })}
      </div>
    </article>
  }
}
