//! 方式行的星座 / 幅度 / 双音示意。
//!
//! ASK 画两电平方波，FSK / MSK·GFSK 画双音或连续变频波形，PSK / QAM 画
//! 星座点；右上角只写 `ASK` / `I/Q` / `FSK` / `GFSK` 英文小标。整块装饰
//! （`aria-hidden`），语义在方式名与说明原文。

use ham_web_core::digital_comms::Scheme;
use leptos::prelude::*;

use super::constellation_glyph::ConstellationGlyph;
use super::wave_glyph::{WaveGlyph, WaveKind};
use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn SchemeGlyph(scheme: Scheme) -> impl IntoView {
  let (tag, inner) = match scheme {
    Scheme::Ask => (
      "ASK",
      view! {
        <ResponsiveGlyph
          class="md-dcm-wave"
          base_width=72.0
          base_height=48.0
          markup=r#"<path class="md-dcm-axis" d="M8 40h56"></path><path class="md-dcm-wave-line" d="M10 32h12V16h12v16h12V16h12v16h4"></path>"#.to_owned()
        />
      }
      .into_any(),
    ),
    Scheme::Fsk => ("FSK", view! { <WaveGlyph kind=WaveKind::Fsk /> }.into_any()),
    Scheme::Msk => (
      "GFSK",
      view! { <WaveGlyph kind=WaveKind::Msk /> }.into_any(),
    ),
    _ => {
      let kind = scheme
        .constellation()
        .expect("non-waveform scheme must map to a constellation");
      ("I/Q", view! { <ConstellationGlyph kind=kind /> }.into_any())
    }
  };

  view! {
    <div class="md-dcm-glyph" data-kind=scheme.as_str() aria-hidden="true">
      {inner}
      <span class="md-dcm-glyph-tag md-mono">{tag}</span>
    </div>
  }
}
