//! 型式册里的一张天线卡：96×64 简图屏框 + 名称 / 缩写 / 适用 + 增益原文与同刻度轨 + 简述。
//!
//! 增益原文始终逐字显示在轨上方；轨道只是呈现派生（`aria-hidden`）。跳转高亮由
//! `data-hit` 控制（1.6s 后由页面计时器清除），同时卡片可接收焦点（`tabindex="-1"`）。

use ham_web_core::antennas::{AntennaType, gain_bands};
use leptos::prelude::*;

use super::gain_bars::GainBars;
use super::{card_id, sketch_aria_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnCard(
  entry: &'static AntennaType,
  family: &'static str,
  active: RwSignal<Option<&'static str>>,
) -> impl IntoView {
  let id = card_id(entry.abbr);
  let name_id = format!("{id}-name");
  let labelled_by = name_id.clone();
  let scale = gain_bands(entry.gain);
  let relative = scale.relative;
  let track = if relative {
    view! { <div class="md-an-relrow md-mono">{move || t("knowledge.an-relative-row")}</div> }
      .into_any()
  } else {
    view! {
      <div class="md-an-gbar" aria-hidden="true">
        <GainBars scale=scale />
        <i class="md-an-zero" aria-hidden="true"></i>
      </div>
    }
    .into_any()
  };

  view! {
    <article
      class="md-an-card"
      id=id
      data-an-card=entry.abbr
      data-fam=family
      data-relative=relative.then_some("true")
      data-hit=move || if active.get() == Some(entry.abbr) { "1" } else { "0" }
      tabindex="-1"
      aria-labelledby=labelled_by
    >
      <div class="md-an-card-top">
        <div
          class="md-an-svg"
          role="img"
          aria-label=move || sketch_aria_text(&kt_tracked(entry.name))
        >
          <svg
            viewBox="0 0 100 60"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
            inner_html=entry.svg
          ></svg>
        </div>
        <div class="md-an-id">
          <h4 class="md-an-name" id=name_id>
            {move || kt_tracked(entry.name)}
          </h4>
          <div class="md-an-abbr md-mono">{entry.abbr}</div>
          <div class="md-an-use">
            <span class="md-label">{move || t("knowledge.applicable")}</span>
            {move || kt_tracked(entry.usage)}
          </div>
        </div>
      </div>
      <div class="md-an-gain">
        <div class="md-an-gain-head">
          <span class="md-label">{move || t("tools.gain")}</span>
          <span class="md-an-gain-text">{move || kt_tracked(entry.gain)}</span>
        </div>
        {track}
      </div>
      <p class="md-an-desc">{move || kt_tracked(entry.desc)}</p>
    </article>
  }
}
