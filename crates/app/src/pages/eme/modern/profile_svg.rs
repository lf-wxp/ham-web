//! 02 仰角剖面示意：0–24 h × 0–90°，只画几何，不写 SVG 文字。
//!
//! 窗口阴影、门槛虚线与曲线来自 `ham_web_core::eme_plan::profile_shape`（只重排
//! 时刻表与窗口的几何，不表示链路预算）。按 SVG 自身盒子的宽高比重绘（几何在
//! `ham_web_core::page_head_svg::fit_svg_geometry`）；轴刻度、图例与文字标注都在 HTML 里，
//! 避免全宽图缩放时文字缩到读不出。装饰图形 `aria-hidden`。

use ham_web_core::eme_plan::{
  PROFILE_BOTTOM, PROFILE_TOP, PROFILE_VIEW_HEIGHT, PROFILE_VIEW_WIDTH, ProfileShape,
};
use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

fn profile_markup(shape: &ProfileShape) -> String {
  let mut out = String::new();
  let height = PROFILE_BOTTOM - PROFILE_TOP;
  for (x, width) in &shape.windows {
    out.push_str(&format!(
      r#"<rect class="md-eme-profile-window" x="{x:.1}" y="{PROFILE_TOP}" width="{width:.1}" height="{height}"></rect>"#
    ));
  }
  out.push_str(&format!(
    r#"<path class="md-eme-profile-line" d="M40 {PROFILE_BOTTOM}h940"></path>"#
  ));
  if let Some(y) = shape.threshold_y {
    out.push_str(&format!(
      r#"<path class="md-eme-profile-threshold" d="M40 {y:.1}h940"></path>"#
    ));
  }
  if !shape.curve.is_empty() {
    out.push_str(&format!(
      r#"<path class="md-eme-profile-curve" d="{}"></path>"#,
      shape.curve
    ));
  }
  out.push_str(&format!(
    r#"<path class="md-eme-profile-stem" d="{}"></path>"#,
    shape.stems
  ));
  if let Some((x, y)) = shape.peak {
    out.push_str(&format!(
      r#"<circle class="md-eme-profile-dot" cx="{x:.1}" cy="{y:.1}" r="2.6"></circle>"#
    ));
  }
  out
}

#[component]
pub(super) fn EmeProfileSvg(shape: ProfileShape) -> impl IntoView {
  view! {
    <ResponsiveGlyph
      class="md-eme-profile-svg"
      base_width=PROFILE_VIEW_WIDTH
      base_height=PROFILE_VIEW_HEIGHT
      markup=profile_markup(&shape)
    />
  }
}
