//! 卫星架的一行：标识（名称 / 信号 tag / 可选「历史参考」）→ 读数（频点 + 频点尺）→ 说明。
//!
//! 名称 / 信号 / 频点 / 说明逐字经知识库词典渲染；信号小写标识决定 tag 与标记配色，
//! 「历史参考」只来自说明原文（`weather_sat_legacy`）。

use ham_web_core::weather_sat::{WEATHER_SATS, weather_sat_legacy, weather_sat_signal};
use leptos::prelude::*;

use super::freq_track::FreqTrack;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn SatRow(index: usize, band_index: usize) -> impl IntoView {
  let sat = &WEATHER_SATS[index];
  let signal_key = weather_sat_signal(sat.signal).map_or("", |signal| signal.key());
  let legacy = weather_sat_legacy(sat.note);
  let label_id = format!("md-ws-sat-{}", index + 1);
  let name = sat.name;
  let signal = sat.signal;
  let freq = sat.freq;
  let note = sat.note;

  view! {
    <article
      class="md-ws-sat"
      data-signal=signal_key
      data-legacy=flag_attr(legacy)
      aria-labelledby=label_id.clone()
    >
      <div class="md-ws-sat-id">
        <h4 class="md-ws-sat-name" id=label_id.clone()>
          {move || kt_tracked(name)}
        </h4>
        <span class="md-ws-sat-signal md-mono">{move || kt_tracked(signal)}</span>
        {legacy
          .then(|| {
            view! { <span class="md-ws-sat-flag md-mono">{move || t("knowledge.ws-sat-legacy")}</span> }
          })}
      </div>
      <div class="md-ws-sat-readout">
        <span class="md-ws-sat-freq md-mono">{move || kt_tracked(freq)}</span>
        <FreqTrack index=index band_index=band_index />
      </div>
      <p class="md-ws-sat-note">{move || kt_tracked(note)}</p>
    </article>
  }
}
