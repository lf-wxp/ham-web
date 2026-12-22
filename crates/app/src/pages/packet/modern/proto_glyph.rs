//! 协议形态小图：切片成包 / 源—目的 + 校验。
//!
//! 图示只示意「切片 + 地址」与「源 / 目的 + 校验」，不是 AX.25 帧结构或地址字段布局；
//! 装饰图形 `aria-hidden`，语义由卡片名称与原文承担。路径取值沿用设计板 `pg_packet.js`。

use ham_web_core::packet::PktGlyph;
use leptos::prelude::*;

#[component]
pub(super) fn ProtoGlyph(glyph: PktGlyph) -> impl IntoView {
  let shapes = match glyph {
    PktGlyph::Packet => view! {
      <>
        <path class="md-pkt-glyph-dash" d="M4 30h28M228 30h28"></path>
        <circle class="md-pkt-glyph-dot" cx="10" cy="30" r="1.6"></circle>
        <circle class="md-pkt-glyph-dot" cx="18" cy="30" r="1.6"></circle>
        <circle class="md-pkt-glyph-dot" cx="26" cy="30" r="1.6"></circle>
        <g class="md-pkt-glyph-box">
          <rect x="38" y="14" width="52" height="32" rx="4"></rect>
          <rect x="102" y="14" width="52" height="32" rx="4"></rect>
          <rect x="166" y="14" width="52" height="32" rx="4"></rect>
        </g>
        <g class="md-pkt-glyph-line">
          <path d="M48 25h22M48 32h12"></path>
          <path d="M112 25h22M112 32h12"></path>
          <path d="M176 25h22M176 32h12"></path>
        </g>
        <g class="md-pkt-glyph-dot">
          <circle cx="80" cy="22" r="2"></circle>
          <circle cx="144" cy="22" r="2"></circle>
          <circle cx="208" cy="22" r="2"></circle>
        </g>
      </>
    }
    .into_any(),
    PktGlyph::Link => view! {
      <>
        <g class="md-pkt-glyph-box">
          <rect x="8" y="16" width="78" height="28" rx="4"></rect>
          <rect x="174" y="16" width="78" height="28" rx="4"></rect>
        </g>
        <g class="md-pkt-glyph-line">
          <path d="M22 30h34M22 37h22"></path>
          <path d="M188 30h34M188 37h22"></path>
        </g>
        <path class="md-pkt-glyph-dash" d="M88 30h52M142 30h30"></path>
        <path class="md-pkt-glyph-check" d="M113 30l7 7 15-17"></path>
      </>
    }
    .into_any(),
  };

  view! {
    <svg class="md-pkt-glyph" viewBox="0 0 260 60" fill="none" aria-hidden="true">
      {shapes}
    </svg>
  }
}
