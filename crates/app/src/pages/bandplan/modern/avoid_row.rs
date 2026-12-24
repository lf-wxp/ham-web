//! 一条应避免占用的区段：波段 / 范围 / 原因 + 红色轨道。

use ham_web_core::bandplan::AVOID_RANGES;
use leptos::prelude::*;

use super::band_rail::{BandRail, RailTone};
use crate::{data::kt_tracked, i18n::tf};

#[component]
pub(super) fn AvoidRow(index: usize) -> impl IntoView {
  let avoid = &AVOID_RANGES[index];
  let label = Signal::derive(move || {
    let range = kt_tracked(avoid.range);
    let note = kt_tracked(avoid.note);
    tf("knowledge.bp-avoid-aria", &[avoid.band, &range, &note])
  });

  view! {
    <article class="md-bp-avoid">
      <span class="md-bp-bandtag md-mono">{avoid.band}</span>
      <span class="md-bp-avoid-range md-mono">{move || kt_tracked(avoid.range)}</span>
      <span class="md-bp-avoid-note">{move || kt_tracked(avoid.note)}</span>
      <div class="md-bp-avoid-rail">
        <BandRail
          tone=RailTone::Avoid
          band=avoid.band
          range=avoid.range
          guard=false
          label=label
        />
      </div>
    </article>
  }
}
