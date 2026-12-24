//! 正册里的一个波段块：头（名称 / 范围 / 子段数 / 摘要 chips）+ 构成轨 + 子段清单。

use ham_web_core::bandplan::{
  ModeClass, band_category, band_unit, plan_flags, plan_for, segment_width_pct,
};
use leptos::prelude::*;

use super::{pct_width_style, seg_unit_text, translated};
use crate::i18n::t;

#[component]
pub(super) fn BandRow(band: &'static str) -> impl IntoView {
  let Some(plan) = plan_for(band) else {
    return ().into_any();
  };
  let flags = plan_flags(plan);
  let title_id = format!("md-bp-band-{band}-title");
  let labelled_by = title_id.clone();
  let cat_unit = format!("{} · {}", band_category(plan).label(), band_unit(plan));
  let warc = flags.warc.then(|| {
    view! { <span class="md-bp-chip" data-tone="gold">"WARC"</span> }
  });
  let tones = if flags.phone { "accent" } else { "blue" };
  let phone_label = move || {
    if flags.phone {
      t("knowledge.bp-chip-phone")
    } else {
      t("knowledge.bp-chip-cw")
    }
  };
  let count = plan.segments.len();
  let bars = plan
    .segments
    .iter()
    .map(|seg| {
      view! {
        <i
          class="md-bp-seg"
          data-modes=ModeClass::of(seg.modes).slug()
          style=pct_width_style(segment_width_pct(plan, seg.range))
        ></i>
      }
    })
    .collect_view();
  let rows = plan
    .segments
    .iter()
    .map(|seg| {
      view! {
        <div
          class="md-bp-segrow"
          data-modes=ModeClass::of(seg.modes).slug()
          role="listitem"
        >
          <span class="md-bp-segdot" aria-hidden="true"></span>
          <span class="md-bp-segrange md-mono">{seg.range}</span>
          <span class="md-bp-segtext">{translated(seg.text)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <article class="md-bp-band" aria-labelledby=labelled_by>
      <div class="md-bp-band-head">
        <div class="md-bp-band-id">
          <h4 id=title_id class="md-bp-band-name md-mono">{plan.band}</h4>
          <span class="md-bp-band-range md-mono">{plan.freq_range}</span>
        </div>
        <span class="md-bp-band-count md-mono">{move || seg_unit_text(count)}</span>
        <div class="md-bp-band-tags">
          <span class="md-bp-chip">{cat_unit}</span>
          {warc}
          <span class="md-bp-chip" data-tone=tones>{phone_label}</span>
        </div>
      </div>
      <div class="md-bp-bar" aria-hidden="true">{bars}</div>
      <div class="md-bp-segs" role="list">{rows}</div>
    </article>
  }
  .into_any()
}
