//! 一条题库频率窗口：左标（波段 + 工作模式）+ 右侧原文与边界说明 + 波段内轨道。

use ham_web_core::bandplan::{MODE_WINDOWS, plan_for};
use leptos::prelude::*;

use super::band_rail::{BandRail, RailTone};
use crate::{data::kt_tracked, i18n::tf};

#[component]
pub(super) fn WindowRow(index: usize) -> impl IntoView {
  let window = &MODE_WINDOWS[index];
  let band_range = plan_for(window.band).map_or("", |plan| plan.freq_range);
  let label = Signal::derive(move || {
    let text = kt_tracked(window.window);
    tf(
      "knowledge.bp-window-aria",
      &[window.band, window.mode, &text, band_range],
    )
  });

  view! {
    <article class="md-bp-window">
      <div class="md-bp-window-id">
        <span class="md-bp-bandtag md-mono">{window.band}</span>
        <span class="md-bp-mode md-mono" data-mode=window.mode>
          {window.mode}
        </span>
      </div>
      <div class="md-bp-window-body">
        <div class="md-bp-window-head">
          <span class="md-bp-window-range md-mono">{move || kt_tracked(window.window)}</span>
          <span class="md-bp-window-note">{move || kt_tracked(window.note)}</span>
        </div>
        <BandRail
          tone=RailTone::Win
          band=window.band
          range=window.window
          guard=true
          label=label
        />
      </div>
    </article>
  }
}
