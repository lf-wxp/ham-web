//! 03 测量四法的小图：180×120 线框（谐振 / 通带 / TDR 断点 / 圆图读数）。
//!
//! 四张图只把流程 02–05 的关系画出来，不标频率、插损、阻抗或距离；纯装饰 `aria-hidden`，
//! 信息由卡内原句与读法键承载。图内文字只用 `SWR` / `f` / `MIN` / `S21` / `S11` / `PASS` /
//! `BREAK` / `TDR` / `Γ` / `φ`，不随语言翻译。路径取值沿用设计板 `pg_vna.js` 的 `S9.vnaFig`。

use leptos::prelude::*;

const ANTENNA_FIG: &str = concat!(
  r#"<g class="md-vna-fig-grid" aria-hidden="true">"#,
  r#"<path d="M18 24H162M18 54H162M18 84H162M54 18V104M90 18V104M126 18V104"></path></g>"#,
  r#"<path class="md-vna-fig-axis" d="M18 18V104H162"></path>"#,
  r#"<path class="md-vna-fig-s11" d="M18 38C54 42 72 98 90 100C108 98 126 42 162 38"></path>"#,
  r#"<path class="md-vna-fig-min" d="M90 100V104"></path>"#,
  r#"<circle class="md-vna-fig-ring" cx="90" cy="100" r="5"></circle>"#,
  r#"<text class="md-vna-fig-lab" x="18" y="14">SWR</text>"#,
  r#"<text class="md-vna-fig-lab" x="162" y="117" text-anchor="end">f</text>"#,
  r#"<text class="md-vna-fig-lab" x="90" y="117" text-anchor="middle">MIN</text>"#,
);

const FILTER_FIG: &str = concat!(
  r#"<g class="md-vna-fig-grid" aria-hidden="true">"#,
  r#"<path d="M18 24H162M18 54H162M18 84H162M54 18V104M90 18V104M126 18V104"></path></g>"#,
  r#"<rect class="md-vna-fig-band" x="66" y="18" width="48" height="86" aria-hidden="true"></rect>"#,
  r#"<path class="md-vna-fig-axis" d="M18 18V104H162"></path>"#,
  r#"<path class="md-vna-fig-s21" d="M18 92C48 92 56 50 66 50H114C124 50 132 92 162 92"></path>"#,
  r#"<path class="md-vna-fig-s11" d="M18 34C48 36 56 80 66 82H114C124 80 132 36 162 34"></path>"#,
  r#"<path class="md-vna-fig-edge" d="M66 18V104M114 18V104"></path>"#,
  r#"<text class="md-vna-fig-lab" x="18" y="14">S21 / S11</text>"#,
  r#"<text class="md-vna-fig-lab" x="90" y="117" text-anchor="middle">PASS</text>"#,
);

const FEEDLINE_FIG: &str = concat!(
  r#"<g class="md-vna-fig-coax" aria-hidden="true">"#,
  r#"<path d="M14 30H92M106 30H166"></path>"#,
  r#"<circle cx="14" cy="30" r="4"></circle>"#,
  r#"<circle cx="166" cy="30" r="4"></circle>"#,
  r#"<path d="M92 24l6 6-6 6M106 24l-6 6 6 6"></path></g>"#,
  r#"<g class="md-vna-fig-grid" aria-hidden="true">"#,
  r#"<path d="M18 76H162M18 96H162M54 62V104M90 62V104M126 62V104"></path></g>"#,
  r#"<path class="md-vna-fig-axis" d="M18 62V104H162"></path>"#,
  r#"<path class="md-vna-fig-tdr" d="M18 96H36V70H44V96H108V80H116V96H162"></path>"#,
  r#"<path class="md-vna-fig-min" d="M99 30V96"></path>"#,
  r#"<text class="md-vna-fig-lab" x="18" y="14">BREAK</text>"#,
  r#"<text class="md-vna-fig-lab" x="18" y="117">TDR</text>"#,
);

const READ_FIG: &str = concat!(
  r#"<circle class="md-vna-fig-frame" cx="82" cy="58" r="42"></circle>"#,
  r#"<path class="md-vna-fig-axis" d="M40 58H124M82 16V100"></path>"#,
  r#"<circle class="md-vna-fig-swr" cx="82" cy="58" r="18"></circle>"#,
  r#"<path class="md-vna-fig-phase" d="M82 58L94 46"></path>"#,
  r#"<circle class="md-vna-fig-dot" cx="94" cy="46" r="3"></circle>"#,
  r#"<text class="md-vna-fig-lab" x="32" y="20">Γ</text>"#,
  r#"<text class="md-vna-fig-lab" x="130" y="20" text-anchor="end">SWR</text>"#,
  r#"<text class="md-vna-fig-lab" x="106" y="88">φ</text>"#,
);

fn figure_markup(key: &str) -> &'static str {
  match key {
    "antenna" => ANTENNA_FIG,
    "filter" => FILTER_FIG,
    "feedline" => FEEDLINE_FIG,
    "read" => READ_FIG,
    _ => "",
  }
}

#[component]
pub(super) fn VnaStepFig(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-vna-fig-svg"
      viewBox="0 0 180 120"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=figure_markup(kind)
    ></svg>
  }
}
