//! 侧栏「路径 / PATH」：距离 / 方位 / 中点地方时 / MUF / LUF 五项（随查看时刻变化）。

use leptos::prelude::*;

use super::HeatState;
use crate::i18n::t;

#[component]
pub(super) fn PathBlock(state: HeatState) -> impl IntoView {
  view! {
    {move || {
      let h = state.hour_idx();
      state
        .map
        .with(|opt| {
          let Some(m) = opt.as_ref() else {
            return ().into_any();
          };
          let hour = format!("{h:02}:00 UTC");
          let dist = format!("{:.0}", m.distance_km);
          let bearing = format!("{:.0}", m.bearing_deg);
          let local = format!("{:.1}", m.local_hour_at(h));
          let muf = format!("{:.1}", m.muf_at(h));
          let luf = format!("{:.1}", m.luf_at(h));
          view! {
            <div class="md-muf-side-block">
              <div class="md-muf-block-head">
                <span>{move || t("knowledge.muf-path-title")}</span>
                <span class="md-mono">{hour}</span>
              </div>
              <div class="md-muf-path-reads">
                <span class="md-muf-path-read">
                  <i>{move || t("knowledge.muf-read-distance")}</i>
                  <b class="md-mono">{dist}</b>
                  <em class="md-mono">"km"</em>
                </span>
                <span class="md-muf-path-read">
                  <i>{move || t("knowledge.eme-read-az")}</i>
                  <b class="md-mono">{bearing}</b>
                  <em class="md-mono">"°"</em>
                </span>
                <span class="md-muf-path-read">
                  <i>{move || t("knowledge.muf-read-local")}</i>
                  <b class="md-mono">{local}</b>
                  <em class="md-mono">"h"</em>
                </span>
                <span class="md-muf-path-read">
                  <i class="md-mono">"MUF"</i>
                  <b class="md-mono">{muf}</b>
                  <em class="md-mono">"MHz"</em>
                </span>
                <span class="md-muf-path-read">
                  <i class="md-mono">"LUF"</i>
                  <b class="md-mono">{luf}</b>
                  <em class="md-mono">"MHz"</em>
                </span>
              </div>
            </div>
          }
          .into_any()
        })
    }}
  }
}
