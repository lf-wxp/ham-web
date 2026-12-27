//! 四台仪器 SVG（300 × 132，固定比例小图）：距离轴 / 谐振峰 / 噪声温度条 / 单元间距。
//!
//! 只画原文里已有的关系，不标数值刻度，`aria-hidden`；盒宽锁 `max-width: 300px`、
//! `height: auto`，随栏宽等比缩小、不横向拉伸。图注与读数在 `.md-ath-inst` 里可见，
//! 由它们承担读屏说明。

use leptos::prelude::*;

fn svg_markup(kind: &str) -> &'static str {
  match kind {
    "range" => concat!(
      r#"<path class="md-ath-r-band md-ath-r-band-near" d="M18 86h84"></path>"#,
      r#"<path class="md-ath-r-band" d="M96 86h100"></path>"#,
      r#"<path class="md-ath-r-band md-ath-r-band-far" d="M196 86h86"></path>"#,
      r#"<path class="md-ath-r-axis" d="M18 86h256"></path>"#,
      r#"<path class="md-ath-r-head" d="M274 86l-7-3M274 86l-7 3"></path>"#,
      r#"<path class="md-ath-r-mark" d="M102 38v48M196 38v48"></path>"#,
      r#"<circle class="md-ath-r-dot" cx="102" cy="38" r="2.2"></circle>"#,
      r#"<circle class="md-ath-r-dot" cx="196" cy="38" r="2.2"></circle>"#,
      r#"<text class="md-ath-r-lab" x="102" y="28" text-anchor="middle">r = λ/2π</text>"#,
      r#"<text class="md-ath-r-lab" x="196" y="28" text-anchor="middle">r = 2D²/λ</text>"#,
      r#"<text class="md-ath-r-near" x="14" y="100">0</text>"#,
      r#"<path class="md-ath-r-ant" d="M34 56v30M34 70l-9-9M34 70l9-9"></path>"#,
    ),
    "q" => concat!(
      r#"<path class="md-ath-q-base" d="M18 104h264"></path>"#,
      r#"<path class="md-ath-q-f0" d="M150 24v80"></path>"#,
      r#"<path class="md-ath-q-broad" d="M24 104C80 104 106 30 150 30s70 74 126 74"></path>"#,
      r#"<path class="md-ath-q-sharp" d="M24 104C118 104 140 30 150 30s38 74 126 74"></path>"#,
      r#"<text class="md-ath-q-lab" x="150" y="18" text-anchor="middle">f₀</text>"#,
      r#"<path class="md-ath-q-bw md-ath-q-bw-sharp" d="M140 112h20"></path>"#,
      r#"<path class="md-ath-q-bw md-ath-q-bw-broad" d="M112 120h76"></path>"#,
    ),
    "noise" => concat!(
      r#"<path class="md-ath-n-scale" d="M48 22v88"></path>"#,
      r#"<path class="md-ath-n-tick" d="M44 26h8M44 66h8M44 106h8"></path>"#,
      r#"<text class="md-ath-n-lab" x="58" y="30">290 K</text>"#,
      r#"<text class="md-ath-n-lab" x="58" y="110">K</text>"#,
      r#"<path class="md-ath-n-bar" d="M140 46h96v20h-96z"></path>"#,
      r#"<path class="md-ath-n-bar-k" d="M140 46h64v20h-64z"></path>"#,
      r#"<path class="md-ath-n-bar-r" d="M204 46h32v20h-32z"></path>"#,
      r#"<path class="md-ath-n-bracket" d="M140 78v6h96v-6"></path>"#,
      r#"<text class="md-ath-n-lab" x="140" y="40">T ant</text>"#,
      r#"<text class="md-ath-n-lab" x="212" y="40">T rx</text>"#,
      r#"<text class="md-ath-n-lab" x="140" y="98">T sys</text>"#,
    ),
    _ => concat!(
      r#"<path class="md-ath-c-ant" d="M92 34v60M208 34v60"></path>"#,
      r#"<path class="md-ath-c-arm" d="M76 64h32M192 64h32"></path>"#,
      r#"<path class="md-ath-c-arc" d="M110 46c22 10 58 10 80 0"></path>"#,
      r#"<path class="md-ath-c-arc" d="M110 82c22-10 58-10 80 0"></path>"#,
      r#"<path class="md-ath-c-head" d="M186 44l6 2-2 6M186 84l6-2-2-6"></path>"#,
      r#"<text class="md-ath-c-lab" x="150" y="30" text-anchor="middle">Z12</text>"#,
      r#"<path class="md-ath-c-dim" d="M92 106h116M92 102v8M208 102v8"></path>"#,
      r#"<text class="md-ath-c-lab" x="150" y="122" text-anchor="middle">d</text>"#,
      r#"<text class="md-ath-c-num" x="92" y="28" text-anchor="middle">1</text>"#,
      r#"<text class="md-ath-c-num" x="208" y="28" text-anchor="middle">2</text>"#,
    ),
  }
}

#[component]
pub(super) fn AthInstrumentSvg(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-ath-inst-svg"
      viewBox="0 0 300 132"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=svg_markup(kind)
    ></svg>
  }
}
