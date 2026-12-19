//! 页头右侧的 5 行带宽谱：缩写 + 8px 迷你轨道 + 原文读数。
//!
//! 只画总览，不复制机架正文；`<1024` 由样式整块收起（机架自带同一把尺的轴），
//! 避免同一信息画两遍、也避免页头挤占首屏。

use ham_web_core::analog_modes::ANALOG_MODES;
use leptos::prelude::*;

use super::band_track::BandTrack;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BandSpectrum() -> impl IntoView {
  view! {
    <div class="md-am-spectrum">
      <div class="md-am-spectrum-head">
        <span>{move || t("knowledge.am-spectrum-title")}</span>
        <span class="md-mono">{move || t("knowledge.am-spectrum-note")}</span>
      </div>
      {ANALOG_MODES
        .iter()
        .map(|mode| {
          view! {
            <div class="md-am-spec-row">
              <span class="md-am-spec-abbr md-mono">{move || kt_tracked(mode.abbr)}</span>
              <BandTrack bandwidth=mode.bandwidth mini=true />
              <span class="md-am-spec-value md-mono">
                {move || kt_tracked(mode.bandwidth)}
              </span>
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
