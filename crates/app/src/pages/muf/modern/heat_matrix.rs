//! 10 波段 × 24 时刻可靠度矩阵：10m 在最上、160m 在最下；格 24 × 24，窄屏只横滑不压格。
//!
//! 每格是按钮（`aria-label` 含波段 / UTC / 可靠度，`aria-pressed` 表示是否选中），
//! 点选同时切换选中波段与查看时刻；五档色由 `reliability_level` 给出。

use ham_web_core::voacap::{HOURS_PER_DAY, reliability_level};
use leptos::prelude::*;

use super::{HeatState, hour_label, matrix_aria_text, percent};
use crate::ui::{ScrollRegion, TextValue};

#[component]
pub(super) fn HeatMatrix(state: HeatState) -> impl IntoView {
  let head_cells = (0..HOURS_PER_DAY)
    .map(|h| view! { <span class="md-mono" aria-hidden="true">{hour_label(h)}</span> })
    .collect_view();

  view! {
    <div class="md-muf-heat" role="group" aria-label=Signal::derive(matrix_aria_text)>
      <ScrollRegion
        class="md-muf-heat-scroll"
        aria_label=TextValue::i18n("knowledge.muf-scroll-aria")
      >
        <div class="md-muf-heat-grid">
          <div class="md-muf-hhead">
            <span class="md-muf-hcorner md-mono" aria-hidden="true">"UTC"</span>
            <div class="md-muf-hcells">{head_cells}</div>
          </div>
          {move || {
            state
              .map
              .with(|opt| {
                let Some(m) = opt.as_ref() else {
                  return ().into_any();
                };
                let rows = m
                  .rows
                  .iter()
                  .rev()
                  .map(|row| {
                    let band = row.band;
                    let cells = row
                      .cells
                      .iter()
                      .enumerate()
                      .map(|(h, &reliability)| {
                        let pct = percent(reliability);
                        let label = format!("{band} · {h:02}:00 UTC · {pct}%");
                        let level = reliability_level(reliability);
                        let is_on = move || {
                          state.selected_band.get() == Some(band) && state.hour_idx() == h
                        };
                        view! {
                          <button
                            type="button"
                            class="md-muf-cell"
                            data-level=level
                            data-on=move || is_on().then_some("1")
                            aria-label=label.clone()
                            title=label
                            aria-pressed=move || if is_on() { "true" } else { "false" }
                            on:click=move |_| {
                              state.selected_band.set(Some(band));
                              state.hour.set(h as u32);
                            }
                          ></button>
                        }
                      })
                      .collect_view();
                    view! {
                      <div class="md-muf-hrow">
                        <span class="md-muf-hlabel md-mono">{band}</span>
                        <div class="md-muf-hcells">{cells}</div>
                      </div>
                    }
                  })
                  .collect_view();
                rows.into_any()
              })
          }}
        </div>
      </ScrollRegion>
    </div>
  }
}
