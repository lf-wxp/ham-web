//! 概念节点形态小图：正弦 + 采样栅格 / I/Q 双曲线 / ADC 阶梯 / USB 电视棒 + 天线 / 瀑布屏。
//!
//! 只表达原文所述形态，横纵轴都不标读数；装饰图形 `aria-hidden`，语义由术语与说明承担。
//! 路径取值沿用设计板 `pg_sdr.js` 的 `S9.sdrGlyph`。

use ham_web_core::sdr::SdrGlyph;
use leptos::prelude::*;

#[component]
pub(super) fn NodeGlyph(glyph: SdrGlyph) -> impl IntoView {
  match glyph {
    SdrGlyph::Sine => view! {
      <svg class="md-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
        <path
          class="md-sdr-glyph-line"
          d="M6 22c8-14 14-14 22 0s14 14 22 0 14-14 22 0"
        ></path>
        <path class="md-sdr-glyph-grid" d="M28 8v28M50 8v28M72 8v28"></path>
        <path class="md-sdr-glyph-mark" d="M8 38h72"></path>
      </svg>
    }
    .into_any(),
    // I 半周期宽 22，Q 向右错开 11，从波谷开始，到波峰结束。
    SdrGlyph::Iq => view! {
      <svg class="md-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
        <path
          class="md-sdr-glyph-line"
          d="M6 22c8-12 14-12 22 0s14 12 22 0 14-12 22 0"
        ></path>
        <path
          class="md-sdr-glyph-line md-sdr-glyph-iq"
          d="M6 31c3.5 0 7-3 11-9c8-12 14-12 22 0s14 12 22 0c4-6 7.5-9 11-9"
        ></path>
        <path class="md-sdr-glyph-mark" d="M8 38h72"></path>
        <text class="md-sdr-glyph-text" x="8" y="12">"I"</text>
        <text class="md-sdr-glyph-text" x="8" y="38">"Q"</text>
      </svg>
    }
    .into_any(),
    SdrGlyph::Adc => view! {
      <svg class="md-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
        <path
          class="md-sdr-glyph-line"
          d="M6 26h10v-8h10v-6h10v-4h10v-2h10"
        ></path>
        <path class="md-sdr-glyph-grid" d="M6 38h76"></path>
        <path class="md-sdr-glyph-mark" d="M52 8h22"></path>
        <path class="md-sdr-glyph-input" d="M4 6v20"></path>
        <text class="md-sdr-glyph-text" x="58" y="34">"ADC"</text>
      </svg>
    }
    .into_any(),
    SdrGlyph::Dongle => view! {
      <svg class="md-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
        <rect class="md-sdr-glyph-box" x="18" y="20" width="38" height="16" rx="2"></rect>
        <path class="md-sdr-glyph-line" d="M56 28h10M66 28v-6"></path>
        <path class="md-sdr-glyph-mark" d="M66 22V8"></path>
        <path class="md-sdr-glyph-ring" d="M60 16a8 8 0 0 1 12 0"></path>
        <path class="md-sdr-glyph-ring" d="M55 11a14 14 0 0 1 22 0"></path>
        <text class="md-sdr-glyph-text" x="20" y="15">"USB"</text>
      </svg>
    }
    .into_any(),
    SdrGlyph::Fall => view! {
      <svg class="md-sdr-glyph" viewBox="0 0 88 44" fill="none" aria-hidden="true">
        <rect class="md-sdr-glyph-screen" x="8" y="8" width="72" height="28" rx="2"></rect>
        <path
          class="md-sdr-glyph-band"
          d="M12 12h22M12 16h16M12 20h28M12 24h12M12 28h20"
        ></path>
        <path class="md-sdr-glyph-carrier" d="M56 9v26"></path>
        <text class="md-sdr-glyph-text" x="60" y="20">"f"</text>
        <text class="md-sdr-glyph-text" x="60" y="32">"t"</text>
      </svg>
    }
    .into_any(),
  }
}
