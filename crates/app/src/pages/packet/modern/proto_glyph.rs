//! 协议形态小图：切片成包 / 源—目的 + 校验。
//!
//! 图示只示意「切片 + 地址」与「源 / 目的 + 校验」，不是 AX.25 帧结构或地址字段布局；
//! 装饰图形 `aria-hidden`，语义由卡片名称与原文承担。路径取值沿用设计板 `pg_packet.js`。
//! 按 SVG 自身盒子的宽高比重绘（几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use ham_web_core::packet::PktGlyph;
use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn ProtoGlyph(glyph: PktGlyph) -> impl IntoView {
  let markup = match glyph {
    PktGlyph::Packet => concat!(
      r#"<path class="md-pkt-glyph-dash" d="M4 30h28M228 30h28"></path>"#,
      r#"<circle class="md-pkt-glyph-dot" cx="10" cy="30" r="1.6"></circle>"#,
      r#"<circle class="md-pkt-glyph-dot" cx="18" cy="30" r="1.6"></circle>"#,
      r#"<circle class="md-pkt-glyph-dot" cx="26" cy="30" r="1.6"></circle>"#,
      r#"<g class="md-pkt-glyph-box">"#,
      r#"<rect x="38" y="14" width="52" height="32" rx="4"></rect>"#,
      r#"<rect x="102" y="14" width="52" height="32" rx="4"></rect>"#,
      r#"<rect x="166" y="14" width="52" height="32" rx="4"></rect>"#,
      r#"</g>"#,
      r#"<g class="md-pkt-glyph-line">"#,
      r#"<path d="M48 25h22M48 32h12"></path>"#,
      r#"<path d="M112 25h22M112 32h12"></path>"#,
      r#"<path d="M176 25h22M176 32h12"></path>"#,
      r#"</g>"#,
      r#"<g class="md-pkt-glyph-dot">"#,
      r#"<circle cx="80" cy="22" r="2"></circle>"#,
      r#"<circle cx="144" cy="22" r="2"></circle>"#,
      r#"<circle cx="208" cy="22" r="2"></circle>"#,
      r#"</g>"#,
    ),
    PktGlyph::Link => concat!(
      r#"<g class="md-pkt-glyph-box">"#,
      r#"<rect x="8" y="16" width="78" height="28" rx="4"></rect>"#,
      r#"<rect x="174" y="16" width="78" height="28" rx="4"></rect>"#,
      r#"</g>"#,
      r#"<g class="md-pkt-glyph-line">"#,
      r#"<path d="M22 30h34M22 37h22"></path>"#,
      r#"<path d="M188 30h34M188 37h22"></path>"#,
      r#"</g>"#,
      r#"<path class="md-pkt-glyph-dash" d="M88 30h52M142 30h30"></path>"#,
      r#"<path class="md-pkt-glyph-check" d="M113 30l7 7 15-17"></path>"#,
    ),
  };
  view! {
    <ResponsiveGlyph
      class="md-pkt-glyph"
      base_width=260.0
      base_height=60.0
      markup=markup.to_owned()
    />
  }
}
