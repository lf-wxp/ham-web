//! 侧栏「选中格 / CELL」：频率 + 可靠度 + MUF / LUF / OWF + 地方时 / 跳数 / 单跳 / 仰角。
//!
//! 未选中波段时只显示操作提示（不伪造读数）；选中后跟随当前查看时刻更新，
//! 跳数与仰角取自与实际计算同一份 `hop_geometry`，OWF 按 `0.85 × MUF` 派生。

use ham_web_core::voacap::{band_in_window, hop_geometry, owf_for};
use leptos::prelude::*;

use super::{HeatState, percent};
use crate::i18n::{t, tp};

#[component]
pub(super) fn CellBlock(state: HeatState) -> impl IntoView {
  view! {
    {move || {
      let h = state.hour_idx();
      let band = state.selected_band.get();
      state
        .map
        .with(|opt| {
          let Some(m) = opt.as_ref() else {
            return ().into_any();
          };
          let head_right = band.map(|b| format!("{b} · {h:02}:00")).unwrap_or_default();
          let inner = match band.and_then(|b| m.cell_at(b, h).map(|(freq, r)| (b, freq, r))) {
            None => {
              view! {
                <p class="md-muf-cellread-note">
                  {move || t("tools.click-a-cell-in")}
                </p>
              }
              .into_any()
            }
            Some((_band, freq, reliability)) => {
              let muf = m.muf_at(h);
              let luf = m.luf_at(h);
              let owf = owf_for(muf);
              let local = m.local_hour_at(h);
              let geom = hop_geometry(m.distance_km);
              let usable = band_in_window(freq, muf, luf);
              let freq_s = format!("{freq:.3}");
              let rel_s = format!("{}%", percent(reliability));
              let kv_muf = format!("MUF {muf:.1}");
              let kv_luf = format!("LUF {luf:.1}");
              let kv_owf = format!("OWF {owf:.1}");
              let note_args = [
                format!("{local:.1}"),
                format!("{}", geom.hops),
                format!("{:.0}", geom.hop_km),
                format!("{:.1}", geom.elevation_deg),
              ];
              let hops = geom.hops;
              view! {
                <div class="md-muf-cellread-main">
                  <b class="md-mono">{freq_s}</b>
                  <i class="md-mono">"MHz"</i>
                  <span class="md-muf-cellread-rel">{rel_s}</span>
                </div>
                <div class="md-muf-cellread-kv">
                  <span class="md-mono">{kv_muf}</span>
                  <span class="md-mono">{kv_luf}</span>
                  <span class="md-mono">{kv_owf}</span>
                </div>
                <p class="md-muf-cellread-note">
                  {move || {
                    tp(
                      "common.local-time-at-path",
                      hops,
                      &[&note_args[0], &note_args[1], &note_args[2], &note_args[3]],
                    )
                  }}
                </p>
                {if usable {
                  ().into_any()
                } else {
                  view! {
                    <p class="md-muf-cellread-note md-muf-cellread-out">
                      {move || t("tools.this-band-is-outside")}
                    </p>
                  }
                  .into_any()
                }}
              }
              .into_any()
            }
          };
          view! {
            <div class="md-muf-side-block" data-slot="muf-cell">
              <div class="md-muf-block-head">
                <span>{move || t("knowledge.muf-cell-title")}</span>
                <span class="md-mono">{head_right}</span>
              </div>
              {inner}
            </div>
          }
          .into_any()
        })
    }}
  }
}
