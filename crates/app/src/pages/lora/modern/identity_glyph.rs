//! 身份卡示意图形：CSS 线性调频曲线 / 网状节点 / 骨干链路。
//!
//! 只表示三种技术的形态，不是实测图；整块装饰（`aria-hidden`），语义由身份卡
//! 名称与说明原文承担。chirp 点串来自 `ham_web_core::lora_knowledge::glyph`。

use ham_web_core::lora_knowledge::glyph::CHIRP;
use leptos::prelude::*;

use super::GlyphKind;

#[component]
pub(super) fn IdentityGlyph(kind: GlyphKind) -> impl IntoView {
  match kind {
    GlyphKind::Chirp => view! {
      <svg class="md-lor-glyph-svg" viewBox="0 0 80 48" fill="none" aria-hidden="true">
        <path class="md-lor-glyph-axis" d="M8 40h64M8 40V8"></path>
        <polyline class="md-lor-glyph-line" points=CHIRP.as_str()></polyline>
        <path class="md-lor-glyph-arrow" d="M64 13l6-3v6z"></path>
      </svg>
    }
    .into_any(),
    GlyphKind::Mesh => view! {
      <svg class="md-lor-glyph-svg" viewBox="0 0 80 48" fill="none" aria-hidden="true">
        <line class="md-lor-glyph-link" x1="40" y1="24" x2="18" y2="12"></line>
        <line class="md-lor-glyph-link" x1="40" y1="24" x2="62" y2="12"></line>
        <line class="md-lor-glyph-link" x1="40" y1="24" x2="20" y2="38"></line>
        <line class="md-lor-glyph-link" x1="40" y1="24" x2="62" y2="38"></line>
        <line class="md-lor-glyph-link" x1="18" y1="12" x2="62" y2="12"></line>
        <line class="md-lor-glyph-link" x1="20" y1="38" x2="62" y2="38"></line>
        <circle class="md-lor-glyph-node" data-hub="1" cx="40" cy="24" r="4"></circle>
        <circle class="md-lor-glyph-node" data-hub="0" cx="18" cy="12" r="2.8"></circle>
        <circle class="md-lor-glyph-node" data-hub="0" cx="62" cy="12" r="2.8"></circle>
        <circle class="md-lor-glyph-node" data-hub="0" cx="20" cy="38" r="2.8"></circle>
        <circle class="md-lor-glyph-node" data-hub="0" cx="62" cy="38" r="2.8"></circle>
      </svg>
    }
    .into_any(),
    GlyphKind::Backbone => view! {
      <svg class="md-lor-glyph-svg" viewBox="0 0 80 48" fill="none" aria-hidden="true">
        <rect class="md-lor-glyph-box" x="8" y="20" width="14" height="12" rx="1"></rect>
        <rect class="md-lor-glyph-box" x="58" y="20" width="14" height="12" rx="1"></rect>
        <path class="md-lor-glyph-link" d="M22 24h36M22 28h36"></path>
        <path class="md-lor-glyph-arc" d="M16 16c8-8 12-8 20 0s12 8 20 0"></path>
        <circle class="md-lor-glyph-node" cx="40" cy="26" r="2.8"></circle>
      </svg>
    }
    .into_any(),
  }
}
