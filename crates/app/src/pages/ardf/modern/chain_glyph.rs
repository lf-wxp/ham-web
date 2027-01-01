//! 测向链路节点的字形：隐蔽电台（机箱 + 天线 + 电波）、测向天线（8 字双向图 +
//! 心形方向图）、测向原理（两站点 + 方位线 + 交点 + 虚线椭圆）。
//!
//! 固定比例示意图（`viewBox` 92 × 56），只表达三种形态，不表示增益、极化或频率；
//! 对读屏隐藏（语义由同卡术语与说明承担）。测向天线两枚图例（双向 / 心形）是字形下方的
//! HTML 行（`md-ardf-glyph-legend`）而不是 SVG `<text>`：三语词长差异大（es `Dos sentidos`
//! 一条就占 72px），放进 92 宽的 `viewBox` 会叠压并被裁切。

use leptos::prelude::*;

use super::labels::glyph_text;

#[component]
pub(super) fn ChainGlyph(kind: &'static str) -> impl IntoView {
  if kind == "beacon" {
    return view! {
      <svg class="md-ardf-glyph-svg" viewBox="0 0 92 56" fill="none" aria-hidden="true">
        <rect x="32" y="20" width="24" height="28" rx="2" stroke="currentColor" stroke-width="1.4"></rect>
        <path d="M44 20V9" stroke="currentColor" stroke-width="1.4"></path>
        <circle cx="44" cy="7" r="2.2" fill="currentColor"></circle>
        <path d="M55 15a13 13 0 0 1 0 20M61 10a20 20 0 0 1 0 30" stroke="currentColor" stroke-opacity=".5"></path>
        <path d="M27 48h30" stroke="currentColor" stroke-opacity=".35"></path>
        <path d="M36 26h4M42 32h4" stroke="currentColor" stroke-opacity=".55"></path>
      </svg>
    }
    .into_any();
  }
  if kind == "antenna" {
    return view! {
      <>
        <svg class="md-ardf-glyph-svg" viewBox="0 0 92 56" fill="none" aria-hidden="true">
          <g transform="translate(13 3) scale(.75)">
            <path d="M28 28C18 16 18 6 28 6s10 10 0 22zM28 28c-10 12-10 22 0 22s10-10 0-22z" stroke="currentColor" stroke-width="1.3"></path>
            <path d="M28 28c-7 9-7 17 0 21 7-4 7-12 0-21z" fill="currentColor" fill-opacity=".08" stroke="none"></path>
            <path d="M66 42c-8-6-12-12-12-18 0-6 5-10 12-10 10 4 16 10 16 16s-6 12-16 16c-4 1-6 0-6-2 0-2 2-3 6-4 4-1 4-3 0-4-4-1-8-3-8-7" stroke="currentColor" stroke-width="1.3"></path>
          </g>
          <path d="M42.5 24h5M46 20.5 50.5 24 46 27.5" stroke="currentColor" stroke-opacity=".6"></path>
        </svg>
        <div class="md-ardf-glyph-legend" aria-hidden="true">
          <span>{move || glyph_text("bidirectional")}</span>
          <span>{move || glyph_text("cardioid")}</span>
        </div>
      </>
    }
    .into_any();
  }
  view! {
    <svg class="md-ardf-glyph-svg" viewBox="0 0 92 56" fill="none" aria-hidden="true">
      <circle cx="18" cy="45" r="3" stroke="currentColor" stroke-width="1.4"></circle>
      <circle cx="74" cy="45" r="3" stroke="currentColor" stroke-width="1.4"></circle>
      <path d="M18 45 46 17M74 45 46 17" stroke="currentColor" stroke-width="1.3"></path>
      <circle cx="46" cy="17" r="3.2" fill="currentColor"></circle>
      <path d="M46 7v6M42 11h8" stroke="currentColor" stroke-opacity=".6"></path>
      <ellipse
        cx="46"
        cy="22"
        rx="13"
        ry="6"
        stroke="currentColor"
        stroke-opacity=".4"
        stroke-dasharray="3 3"
      ></ellipse>
      <path d="M10 52h72" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2 4"></path>
    </svg>
  }
  .into_any()
}
