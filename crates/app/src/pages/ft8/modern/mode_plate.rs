//! 一张概念盘：FT8 / FT4 模式盘带音梳，时间同步 / 软件前置卡给大字读数；
//! 说明原文来自 `FT8_CONCEPTS`，形态与音数由 `FT8_PLATE_META` 派生。

use ham_web_core::ft8::{FT8_CONCEPTS, FT8_PLATE_META};
use leptos::prelude::*;

use super::{plate_big_text, plate_cycle_text, plate_glyph_label, plate_keys};
use crate::data::kt_tracked;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn ModePlate(index: usize) -> impl IntoView {
  let (name, desc) = FT8_CONCEPTS[index];
  let meta = &FT8_PLATE_META[index];
  let kind = meta.kind;
  let label_id = format!("md-ft8-plate-{}", index + 1);

  let glyph = match (meta.tones, meta.hit) {
    (Some(tones), Some(hit)) => {
      let bars = (0..tones)
        .map(|bar| view! { <i data-on=flag_attr(bar == hit)></i> })
        .collect_view();
      view! { <span class="md-ft8-comb" aria-hidden="true">{bars}</span> }.into_any()
    }
    _ => view! {
      {move || {
        plate_big_text(index)
          .map(|big| view! { <span class="md-ft8-plate-big md-mono">{big}</span> })
      }}
    }
    .into_any(),
  };

  let keys = move || {
    plate_keys(index)
      .into_iter()
      .map(|key| view! { <span class="md-ft8-key">{key}</span> })
      .collect_view()
  };

  view! {
    <article
      class="md-ft8-plate"
      data-mode=kind.key()
      aria-labelledby=label_id.clone()
    >
      <div class="md-ft8-plate-head">
        <h3 class="md-ft8-plate-name" id=label_id.clone()>
          {move || kt_tracked(name)}
        </h3>
        <span class="md-ft8-plate-cycle">{move || plate_cycle_text(index)}</span>
      </div>
      <div class="md-ft8-plate-glyph">
        {glyph}
        <span class="md-ft8-plate-glyph-label md-mono">
          {move || plate_glyph_label(index)}
        </span>
      </div>
      <p class="md-ft8-plate-text">{move || kt_tracked(desc)}</p>
      <div class="md-ft8-plate-keys">{keys}</div>
    </article>
  }
}
