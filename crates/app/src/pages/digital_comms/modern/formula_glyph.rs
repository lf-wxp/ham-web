//! 公式方向图：香农递增曲线 / 比特率递增柱 / Eb/N0 换算节点 / 无 ISI 脉冲
//! 与符号边界 / BPSK 下降曲线。
//!
//! 路径取值沿用设计板 `pg_digital_comms.js` 的 `S9.dcmFormulaFig`，只表达方向与
//! 关系，横纵轴都不标数值；装饰图形 `aria-hidden`，语义在公式读数与含义原文。
//! 按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use ham_web_core::digital_comms::FormulaKind;
use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn FormulaGlyph(kind: FormulaKind) -> impl IntoView {
  let markup = match kind {
    FormulaKind::Ebn0 => {
      return view! {
        <div class="md-dcm-eq" aria-hidden="true">
          <span class="md-dcm-eq-node md-mono">"S/N"</span>
          <span class="md-dcm-eq-op md-mono">"× B/Rb"</span>
          <span class="md-dcm-eq-node md-mono" data-tone="accent">"Eb/N0"</span>
        </div>
      }
      .into_any();
    }
    FormulaKind::Shannon => concat!(
      r#"<path class="md-dcm-fig-axis" d="M10 48h100M10 48V8"></path>"#,
      r#"<path class="md-dcm-fig-area" d="M10 48c30 0 44-26 62-34 14-6 26-8 38-8v42z"></path>"#,
      r#"<path class="md-dcm-fig-line" d="M10 48c30 0 44-26 62-34 14-6 26-8 38-8"></path>"#,
    ),
    FormulaKind::Bitrate => concat!(
      r#"<path class="md-dcm-fig-axis" d="M12 48h96"></path>"#,
      r#"<rect class="md-dcm-fig-bar" x="18" y="38" width="12" height="10"></rect>"#,
      r#"<rect class="md-dcm-fig-bar" x="40" y="30" width="12" height="18"></rect>"#,
      r#"<rect class="md-dcm-fig-bar" x="62" y="22" width="12" height="26"></rect>"#,
      r#"<rect class="md-dcm-fig-bar" x="84" y="14" width="12" height="34"></rect>"#,
      r#"<path class="md-dcm-fig-dash" d="M18 8h78"></path>"#,
    ),
    FormulaKind::Nyquist => concat!(
      r#"<path class="md-dcm-fig-axis" d="M10 48h100"></path>"#,
      r#"<path class="md-dcm-fig-line" d="M14 48c6-34 16-34 22 0s16 34 22 0 16-34 22 0 16 34 22 0"></path>"#,
      r#"<path class="md-dcm-fig-dash" d="M28 10v38M76 10v38"></path>"#,
    ),
    FormulaKind::Ber => concat!(
      r#"<path class="md-dcm-fig-axis" d="M10 48h100M10 48V8"></path>"#,
      r#"<path class="md-dcm-fig-line" d="M12 13c18 0 26 2 38 12 12 10 18 20 58 22"></path>"#,
      r#"<path class="md-dcm-fig-dash" d="M10 32h100"></path>"#,
    ),
  };
  view! {
    <ResponsiveGlyph
      class="md-dcm-fig"
      base_width=120.0
      base_height=56.0
      markup=markup.to_owned()
    />
  }
  .into_any()
}
