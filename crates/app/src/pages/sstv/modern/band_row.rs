//! 波段梯的一行：左侧侧带色点 + 波段徽标 + `MHz（LSB / USB）` 整句 + 侧带 chip。
//!
//! 频率整句逐字经知识库词典渲染；侧带 chip 与色点只是原文括号里 `LSB` / `USB` 的
//! 扫读重复（窄屏隐藏 chip，括号已含边带），不新增频点。

use ham_web_core::sstv::{SSTV_FREQS, sstv_sideband};
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn BandRow(index: usize) -> impl IntoView {
  let (band, raw) = SSTV_FREQS[index];
  let sideband = sstv_sideband(raw);
  let sideband_key = sideband.map_or("", |sideband| sideband.key());

  view! {
    <article class="md-sv-band" data-band=band data-sideband=sideband_key>
      <span class="md-sv-band-dot" aria-hidden="true"></span>
      <span class="md-sv-band-badge md-mono">{band}</span>
      <div class="md-sv-band-head">
        <span class="md-sv-band-freq md-mono">{move || kt_tracked(raw)}</span>
        {sideband
          .map(|sideband| view! { <span class="md-sv-band-sb md-mono">{sideband.label()}</span> })}
      </div>
    </article>
  }
}
