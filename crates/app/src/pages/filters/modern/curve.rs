//! 六种滤波器的响应曲线示意（`viewBox` 220×96）：只画通与阻的相对位置。
//!
//! 形状由原文描述决定：低通保低频、高通保高频、带通保中段、陷波在通带里挖一点、
//! 双工器分出发射 / 接收两段、晶体只留窄带。不标频率、带宽、衰减或元件值，色块只
//! 表示通带。迷你版（页头矩阵）不带轴标、锁在 44px 高；两者都走
//! `ResponsiveGlyph`，按元素盒子宽高比横向重绘（几何在
//! `ham_web_core::page_head_svg::fit_svg_geometry`），图形不拉伸。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

/// 响应曲线的原始 `viewBox` 宽高（与设计板 `S9.fltCurve` 一致）。
pub(super) const CURVE_VIEW_WIDTH: f64 = 220.0;
pub(super) const CURVE_VIEW_HEIGHT: f64 = 96.0;

/// 通带色块：只表示「这段频率通过」。
fn pass_markup(kind: &str) -> &'static str {
  match kind {
    "lpf" => r#"<rect class="md-flt-curve-pass" x="16" y="20" width="92" height="56"></rect>"#,
    "hpf" => r#"<rect class="md-flt-curve-pass" x="116" y="20" width="88" height="56"></rect>"#,
    "bpf" => r#"<rect class="md-flt-curve-pass" x="88" y="20" width="52" height="56"></rect>"#,
    "notch" => concat!(
      r#"<rect class="md-flt-curve-pass" x="16" y="20" width="82" height="56"></rect>"#,
      r#"<rect class="md-flt-curve-pass" x="122" y="20" width="82" height="56"></rect>"#,
    ),
    "duplex" => concat!(
      r#"<rect class="md-flt-curve-pass" x="16" y="20" width="68" height="56"></rect>"#,
      r#"<rect class="md-flt-curve-pass" x="140" y="20" width="64" height="56"></rect>"#,
    ),
    "crystal" => r#"<rect class="md-flt-curve-pass" x="106" y="20" width="24" height="56"></rect>"#,
    _ => "",
  }
}

/// 曲线本身：形状来自原文描述的通 / 阻关系，不标任何数值。
fn line_path(kind: &str) -> &'static str {
  match kind {
    "lpf" => "M16 30H92C104 30 108 72 120 72H204",
    "hpf" => "M16 72H100C112 72 116 30 128 30H204",
    "bpf" => "M16 72H70C82 70 88 30 100 30H128C140 30 146 70 158 72H204",
    "notch" => "M16 30H98L110 68L122 30H204",
    "duplex" => "M16 44H84C94 44 98 72 108 72H116C126 72 130 44 140 44H204",
    "crystal" => "M16 72H92C100 72 102 30 110 30H126C134 30 136 72 144 72H204",
    _ => "",
  }
}

/// 位置标记虚线：陷波的中心线、晶体的两条边界。
fn mark_path(kind: &str) -> &'static str {
  match kind {
    "notch" => "M110 30V72",
    "crystal" => "M110 30V72M126 30V72",
    _ => "",
  }
}

/// 全尺寸曲线的轴标与位置标（迷你版不带）。
fn labels_markup(kind: &str) -> &'static str {
  match kind {
    "notch" => concat!(
      r#"<text class="md-flt-curve-lab" x="10" y="16" text-anchor="end">|H|</text>"#,
      r#"<text class="md-flt-curve-lab" x="204" y="91" text-anchor="end">f</text>"#,
      r#"<text class="md-flt-curve-lab" x="110" y="91" text-anchor="middle">f0</text>"#,
    ),
    "crystal" => concat!(
      r#"<text class="md-flt-curve-lab" x="10" y="16" text-anchor="end">|H|</text>"#,
      r#"<text class="md-flt-curve-lab" x="204" y="91" text-anchor="end">f</text>"#,
      r#"<text class="md-flt-curve-lab" x="118" y="91" text-anchor="middle">XTAL</text>"#,
    ),
    "duplex" => concat!(
      r#"<text class="md-flt-curve-lab" x="10" y="16" text-anchor="end">|H|</text>"#,
      r#"<text class="md-flt-curve-lab" x="204" y="91" text-anchor="end">f</text>"#,
      r#"<text class="md-flt-curve-lab" x="50" y="91" text-anchor="middle">TX</text>"#,
      r#"<text class="md-flt-curve-lab" x="172" y="91" text-anchor="middle">RX</text>"#,
    ),
    _ => concat!(
      r#"<text class="md-flt-curve-lab" x="10" y="16" text-anchor="end">|H|</text>"#,
      r#"<text class="md-flt-curve-lab" x="204" y="91" text-anchor="end">f</text>"#,
    ),
  }
}

/// 一张响应曲线的内部标记（网格、通带、轴线、位置标记、曲线与轴标）。
pub(super) fn curve_markup(kind: &str, mini: bool) -> String {
  let mark = mark_path(kind);
  let mark_node = if mark.is_empty() {
    String::new()
  } else {
    format!(r#"<path class="md-flt-curve-mark" d="{mark}"></path>"#)
  };
  let labels = if mini { "" } else { labels_markup(kind) };
  format!(
    concat!(
      r#"<g class="md-flt-curve-grid"><path d="M16 20H204M16 48H204M16 76H204"#,
      r#"M16 20V76M63 20V76M110 20V76M157 20V76M204 20V76"></path></g>"#,
      r#"{}<path class="md-flt-curve-axis" d="M16 12V76H204"></path>{}"#,
      r#"<path class="md-flt-curve-line" d="{}"></path>{}"#,
    ),
    pass_markup(kind),
    mark_node,
    line_path(kind),
    labels,
  )
}

/// 一条响应曲线示意；`mini` 为页头矩阵里的迷你版（不带轴标）。
#[component]
pub(super) fn FltCurve(kind: &'static str, #[prop(optional)] mini: bool) -> impl IntoView {
  let class = if mini {
    "md-flt-curve md-flt-curve--mini"
  } else {
    "md-flt-curve"
  };
  let markup = curve_markup(kind, mini);
  view! {
    <ResponsiveGlyph
      class=class
      base_width=CURVE_VIEW_WIDTH
      base_height=CURVE_VIEW_HEIGHT
      markup=markup
    />
  }
}
