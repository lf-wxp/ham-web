//! 02 结果区：距离 / 方位 / foF2 / MUF 四读数 + 地方时句 + 10 条波段可靠度。
//!
//! 十条按频率自高到低（10m → 160m），与 01 矩阵同序；条与读数复用 `MufBar`。
//! 指定时刻后按路径中点日照修正，未指定时按最佳时段估算（文案取既有 `tools.*` 词条）。

use ham_web_core::muf::forecast::VoacapResponse;
use leptos::prelude::*;

use super::super::p2p::local_time_text;
use super::muf_bar::MufBar;
use super::p2p_bands_aria_text;
use crate::i18n::t;

#[component]
pub(super) fn P2pResult(result: VoacapResponse) -> impl IntoView {
  let dist = format!("{:.0}", result.distance_km);
  let bearing = format!("{:.0}", result.bearing_deg);
  let fof2 = format!("{:.1}", result.fo_f2);
  let muf = format!("{:.1}", result.muf);
  let local = result.local_time_parts();
  let bands_count = result.bands.len();
  // `HF_BANDS` 自低到高返回；展示统一为高频在上（10m → 160m）。
  let bars = result
    .bands
    .into_iter()
    .rev()
    .map(|b| {
      view! {
        <MufBar
          band=b.band
          pct=b.reliability * 100.0
          unusable=!b.usable
        />
      }
    })
    .collect_view();

  view! {
    <div class="md-muf-p2p-result">
      <div class="md-muf-p2p-reads">
        <span class="md-muf-p2p-read">
          <i>{move || t("knowledge.muf-read-distance")}</i>
          <b class="md-mono">{dist}</b>
          <em class="md-mono">"km"</em>
        </span>
        <span class="md-muf-p2p-read">
          <i>{move || t("knowledge.eme-read-az")}</i>
          <b class="md-mono">{bearing}</b>
          <em class="md-mono">"°"</em>
        </span>
        <span class="md-muf-p2p-read">
          <i class="md-mono">"foF2"</i>
          <b class="md-mono">{fof2}</b>
          <em class="md-mono">"MHz"</em>
        </span>
        <span class="md-muf-p2p-read">
          <i class="md-mono">"MUF"</i>
          <b class="md-mono">{muf}</b>
          <em class="md-mono">"MHz"</em>
        </span>
      </div>
      <p class="md-muf-p2p-local">
        {move || local_time_text(&local)}
      </p>
      <div
        class="md-muf-p2p-bands"
        role="group"
        aria-label=p2p_bands_aria_text(bands_count)
      >
        {bars}
      </div>
    </div>
  }
}
