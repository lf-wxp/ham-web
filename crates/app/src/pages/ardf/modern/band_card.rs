//! 一张竞赛频段牌：波段 / 频率读数 + 短标签 + 环形字形 + 原文整句 + 摘词 + 原文串。
//!
//! 波段、频率与短标签来自 `ARDF_BAND_META`，原文整句与原文串（`2m（144MHz）`）逐字
//! 取自 `ARDF_BANDS`（经 `kt_tracked`）；整串保留在卡底，读数是它的拆分。

use ham_web_core::ardf::ArdfBandMeta;
use leptos::prelude::*;

use super::band_loop::BandLoop;
use super::labels::excerpt_text;
use crate::data::kt_tracked;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn BandCard(
  label: &'static str,
  text: &'static str,
  meta: ArdfBandMeta,
) -> impl IntoView {
  let tone = meta.tone;
  let loop_size = meta.loop_size;
  let tag = meta.tag;
  let badge_tone = if tone == "blue" {
    BadgeTone::Blue
  } else {
    BadgeTone::Accent
  };
  let read = meta.read.iter().map(|&(key, value)| {
    view! {
      <li>
        <i>{move || excerpt_text(key)}</i>
        <b>{move || excerpt_text(value)}</b>
      </li>
    }
  });
  view! {
    <article class="md-ardf-band" data-tone=tone aria-label=move || kt_tracked(label)>
      <div class="md-ardf-band-top">
        <div class="md-ardf-band-name">
          <b class="md-mono">{meta.band}</b>
          <span class="md-mono">{meta.freq}</span>
        </div>
        <Badge tone=badge_tone>{move || excerpt_text(tag)}</Badge>
        <span class="md-ardf-band-loop">
          <BandLoop size=loop_size />
        </span>
      </div>
      <p>{move || kt_tracked(text)}</p>
      <ul class="md-ardf-band-read">{read.collect_view()}</ul>
      <span class="md-ardf-band-src md-mono">{move || kt_tracked(label)}</span>
    </article>
  }
}
