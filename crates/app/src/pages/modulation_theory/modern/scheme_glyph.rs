//! 方式行的波形 / 频谱示意：AM / FM / PM 画波形，DSB·SSB 画一对小频谱。
//!
//! DSB 与 SSB 共用一行（core 即一行），两个并排小频谱区分「抑制载波 + 双边带」
//! 与「抑制载波 + 单边带」；缩写取自源名 `DSB / SSB 单边带`。整块装饰
//! （`aria-hidden` 由子图承担），语义在右侧说明原文。

use ham_web_core::modulation_theory::{Scheme, sideband_codes};
use leptos::prelude::*;

use super::spectrum_glyph::{SpectrumGlyph, SpectrumSize};
use super::wave_glyph::WaveGlyph;
use super::{SpectrumKind, WaveKind};

/// 波形由方式枚举直接决定，避免调用方传错参数组时静默画出错误示意图。
fn wave_kind(scheme: Scheme) -> Option<WaveKind> {
  match scheme {
    Scheme::Am => Some(WaveKind::Am),
    Scheme::Fm => Some(WaveKind::Fm),
    Scheme::Pm => Some(WaveKind::Pm),
    Scheme::DsbSsb => None,
  }
}

#[component]
pub(super) fn SchemeGlyph(scheme: Scheme) -> impl IntoView {
  let Some(wave) = wave_kind(scheme) else {
    let (dsb, ssb) = sideband_codes().expect("DSB / SSB source name must keep the ' / ' separator");
    return view! {
      <div class="md-mdt-glyph md-mdt-glyph--pair" aria-hidden="true">
        <span class="md-mdt-mini">
          <b class="md-mono">{dsb}</b>
          <SpectrumGlyph kind=SpectrumKind::Dsb size=SpectrumSize::Mini />
        </span>
        <span class="md-mdt-mini">
          <b class="md-mono">{ssb}</b>
          <SpectrumGlyph kind=SpectrumKind::Ssb size=SpectrumSize::Mini />
        </span>
      </div>
    }
    .into_any();
  };
  view! {
    <div class="md-mdt-glyph" aria-hidden="true">
      <WaveGlyph kind=wave />
    </div>
  }
  .into_any()
}
