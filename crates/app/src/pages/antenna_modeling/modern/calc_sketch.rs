//! 三张估算卡的几何草图：160 × 84 固定比例小图，只标尺寸关系（`L / L/2 / h`、
//! `R / D / 1 / 2 / S1 / S2`、`1/4λ · k / RADIAL`），不标具体米数；数值在读数格里。
//!
//! 固定比例小图按 `viewBox` 锁盒居中（`max-width: 200px; height: auto`），不横向拉伸；
//! SVG `aria-hidden`，说明由卡内读数与原文句承担。

use leptos::prelude::*;

#[component]
pub(super) fn AmtCalcSketch(kind: &'static str) -> impl IntoView {
  let body = match kind {
    "dipole" => view! {
      <>
        <path class="md-amt-sk-wire" d="M16 26H144"></path>
        <circle class="md-amt-sk-feed" cx="80" cy="26" r="2.4"></circle>
        <path class="md-amt-sk-dash" d="M80 26V10"></path>
        <text class="md-amt-sk-lab" x="86" y="12">"h ≈ 150/f"</text>
        <path class="md-amt-sk-dim" d="M16 44H144M16 40v8M144 40v8"></path>
        <text class="md-amt-sk-lab" x="80" y="58" text-anchor="middle">"L"</text>
        <text class="md-amt-sk-mono" x="46" y="72" text-anchor="middle">"L/2"</text>
        <text class="md-amt-sk-mono" x="114" y="72" text-anchor="middle">"L/2"</text>
        <path class="md-amt-sk-dash" d="M80 44v14"></path>
      </>
    }
    .into_any(),
    "yagi" => view! {
      <>
        <path class="md-amt-sk-boom" d="M12 44H148"></path>
        <path class="md-amt-sk-wire" d="M28 16V72M68 22V66M104 26V62M136 30V58"></path>
        <circle class="md-amt-sk-feed" cx="68" cy="44" r="2.4"></circle>
        <text class="md-amt-sk-mono" x="28" y="12" text-anchor="middle">"R"</text>
        <text class="md-amt-sk-mono" x="68" y="18" text-anchor="middle">"D"</text>
        <text class="md-amt-sk-mono" x="104" y="22" text-anchor="middle">"1"</text>
        <text class="md-amt-sk-mono" x="136" y="26" text-anchor="middle">"2"</text>
        <path class="md-amt-sk-dim" d="M28 78H68M28 74v8M68 74v8"></path>
        <path class="md-amt-sk-dim" d="M104 78H136M104 74v8M136 74v8"></path>
        <text class="md-amt-sk-mono" x="48" y="72" text-anchor="middle">"S1"</text>
        <text class="md-amt-sk-mono" x="120" y="72" text-anchor="middle">"S2"</text>
      </>
    }
    .into_any(),
    _ => view! {
      <>
        <path class="md-amt-sk-wire" d="M80 12V66"></path>
        <path class="md-amt-sk-ground" d="M24 66H136"></path>
        <path class="md-amt-sk-radial" d="M80 66L40 76M80 66L120 76"></path>
        <circle class="md-amt-sk-feed" cx="80" cy="66" r="2.4"></circle>
        <path class="md-amt-sk-dim" d="M92 12H98V66H92M92 12h12M92 66h12"></path>
        <text class="md-amt-sk-mono" x="104" y="42" transform="rotate(90 104 42)">"1/4λ · k"</text>
        <text class="md-amt-sk-lab" x="80" y="82" text-anchor="middle">"RADIAL 1/4λ · 1.05"</text>
      </>
    }
    .into_any(),
  };
  view! {
    <svg
      class="md-amt-sketch-svg"
      viewBox="0 0 160 84"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  }
}
