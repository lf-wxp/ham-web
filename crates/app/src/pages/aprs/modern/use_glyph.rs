//! 用法形态小图：轨迹 + 定位针 / 太阳 + 风 / 消息卡 / 准星。
//!
//! 四个图标只表示用法形态，不是 APRS 报文格式、符号码或设备界面；装饰图形 `aria-hidden`，
//! 语义由用法名称与原文说明承担。路径取值沿用设计板 `pg_aprs.js` 的 `S9.aprUseGlyph`。

use ham_web_core::aprs::AprUseGlyph;
use leptos::prelude::*;

#[component]
pub(super) fn UseGlyph(glyph: AprUseGlyph) -> impl IntoView {
  let shapes = match glyph {
    AprUseGlyph::Track => view! {
      <>
        <path
          class="md-apr-glyph-line"
          d="M6 44C20 30 30 30 40 38S62 48 76 26 88 18 92 16"
        ></path>
        <circle class="md-apr-glyph-dot" cx="6" cy="44" r="3"></circle>
        <circle class="md-apr-glyph-dot" cx="40" cy="38" r="2.4"></circle>
        <circle class="md-apr-glyph-dot" cx="76" cy="26" r="2.4"></circle>
        <path
          class="md-apr-glyph-pin"
          d="M90 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM90 20v5"
        ></path>
      </>
    }
    .into_any(),
    AprUseGlyph::Weather => view! {
      <>
        <circle class="md-apr-glyph-line" cx="30" cy="20" r="10"></circle>
        <path class="md-apr-glyph-line" d="M30 4v5M30 31v5M14 20h5M41 20h5M19 9l3 3M38 28l3 3M41 9l-3 3"></path>
        <path
          class="md-apr-glyph-wind"
          d="M52 34h26a5 5 0 1 0-5-5M52 42h34a4 4 0 1 1-4 4M52 50h18"
        ></path>
      </>
    }
    .into_any(),
    AprUseGlyph::Message => view! {
      <>
        <rect class="md-apr-glyph-line" x="8" y="10" width="62" height="32" rx="4"></rect>
        <path class="md-apr-glyph-line" d="M20 21h38M20 29h28"></path>
        <path class="md-apr-glyph-line" d="M60 42l4 8 10-8"></path>
        // 三粒点在原型里是只有 fill 的零面积水平 path，不会绘制；按形态改成圆形。
        <circle class="md-apr-glyph-dot" cx="85" cy="14" r="2"></circle>
        <circle class="md-apr-glyph-dot" cx="85" cy="22" r="2"></circle>
        <circle class="md-apr-glyph-dot" cx="85" cy="30" r="2"></circle>
      </>
    }
    .into_any(),
    AprUseGlyph::Emergency => view! {
      <>
        <circle class="md-apr-glyph-line" cx="48" cy="28" r="20"></circle>
        <circle class="md-apr-glyph-line" cx="48" cy="28" r="8"></circle>
        <path class="md-apr-glyph-line" d="M48 4v10M48 42v10M24 28h10M62 28h10"></path>
        <circle class="md-apr-glyph-dot" cx="48" cy="28" r="2.4"></circle>
      </>
    }
    .into_any(),
  };
  view! {
    <svg class="md-apr-use-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      {shapes}
    </svg>
  }
}
