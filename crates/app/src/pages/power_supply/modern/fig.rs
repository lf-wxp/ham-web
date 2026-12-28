//! 母线四站的示意图形：电压板 / 纹波 / ΔU 压降 / 断路器。
//!
//! 全部是示意画法，只标出的词来自原文：纹波只画「小 / 大」的相对关系，压降只标 ΔU，
//! 断路器只画开关与两个触点；不标频率、实测值、额定电流或元件值。波形迹线按 SVG 自身
//! 盒子的宽高比横向重绘（`ResponsiveGlyph` + `ham_web_core::page_head_svg::fit_svg_geometry`），
//! 高度固定 26px、不拉伸字形。

use ham_web_core::power_supply::SUPPLY_TYPES;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ResponsiveGlyph;

/// 线性电源纹波：小振幅平滑正弦（只表示「小」）。
const LINEAR_TRACE: &str = concat!(
  r#"<path class="md-pws-trace-axis" d="M2 13h112"></path>"#,
  r#"<path class="md-pws-trace-line" d="M2 13c6-6 10-6 16 0s10 6 16 0 10-6 16 0 10 6 16 0 10-6 16 0 10 6 16 0 10-6 16 0"></path>"#,
);

/// 劣质开关电源纹波：密集方波（只表示「大」）。
const SWITCH_TRACE: &str = concat!(
  r#"<path class="md-pws-trace-axis" d="M2 13h112"></path>"#,
  r#"<path class="md-pws-trace-line" d="M2 13h4V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h4"></path>"#,
);

#[component]
pub(super) fn PwsFig(kind: &'static str) -> impl IntoView {
  match kind {
    "voltage" => view! {
      <div class="md-pws-fig md-pws-fig--voltage">
        <span class="md-pws-plate-cell">
          <b class="md-mono">{move || t("knowledge.pws-fig-12v")}</b>
          <i>{move || t("knowledge.pws-fig-float")}</i>
        </span>
        <span class="md-pws-plate-arrow" aria-hidden="true">"→"</span>
        <span class="md-pws-plate-cell" data-hi="1">
          <b class="md-mono">{move || t("knowledge.pw-bus-reading")}</b>
          <i>{move || t("knowledge.mdt-role-output")}</i>
        </span>
      </div>
    }
    .into_any(),
    "ripple" => view! {
      <div class="md-pws-fig">
        <div class="md-pws-trace" data-kind="linear">
          <span class="md-pws-trace-lab">
            {move || kt_tracked(SUPPLY_TYPES[0].0)}
          </span>
          <ResponsiveGlyph
            class="md-pws-trace-svg"
            base_width=116.0
            base_height=26.0
            markup=LINEAR_TRACE.to_owned()
          />
        </div>
        <div class="md-pws-trace" data-kind="switch">
          <span class="md-pws-trace-lab">
            {move || t("knowledge.pws-trace-switch")}
          </span>
          <ResponsiveGlyph
            class="md-pws-trace-svg"
            base_width=116.0
            base_height=26.0
            markup=SWITCH_TRACE.to_owned()
          />
        </div>
        <span class="md-pws-fig-flag md-mono">
          {move || t("knowledge.aa-aperture-flag")}
        </span>
      </div>
    }
    .into_any(),
    "drop" => view! {
      <div class="md-pws-fig md-pws-fig--drop">
        <svg viewBox="0 0 148 44" fill="none" aria-hidden="true" focusable="false">
          <path class="md-pws-fig-wire" d="M4 30h24M36 30h20M64 30h20M92 30h20M120 30h24"></path>
          <circle class="md-pws-fig-node" cx="32" cy="30" r="3"></circle>
          <circle class="md-pws-fig-node" cx="112" cy="30" r="3"></circle>
          <path class="md-pws-fig-mark" d="M72 16v14M66 22l6-6 6 6"></path>
          <text class="md-pws-fig-t md-mono" x="72" y="12" text-anchor="middle">"ΔU"</text>
        </svg>
        <span class="md-pws-fig-flag md-mono">
          {move || t("knowledge.pws-fig-wire")}
        </span>
      </div>
    }
    .into_any(),
    _ => view! {
      <div class="md-pws-fig md-pws-fig--breaker">
        <svg viewBox="0 0 148 44" fill="none" aria-hidden="true" focusable="false">
          <path class="md-pws-fig-wire" d="M4 24h48M92 24h52"></path>
          <circle class="md-pws-fig-node" cx="56" cy="24" r="4"></circle>
          <circle class="md-pws-fig-node" cx="88" cy="24" r="4"></circle>
          <path class="md-pws-fig-mark" d="M59 21l26-13"></path>
        </svg>
        <span class="md-pws-fig-chips">
          <span>{move || t("knowledge.pws-fig-limit")}</span>
          <span>{move || t("tools.stub-match-short")}</span>
        </span>
      </div>
    }
    .into_any(),
  }
}
