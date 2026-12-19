//! 一条模式行：序号沟槽 + 身份带（名称 / 缩写 / 发射类别）+ 带宽读数 +
//! 10px 带宽轨道 + 文字带（说明 / 特点 / 典型用途）。
//!
//! 7 个字段全部来自 `ham_web_core::analog_modes::ANALOG_MODES` 同一条记录；
//! 序号与轨道是装饰（`aria-hidden`），原文读数才是语义来源。

use ham_web_core::analog_modes::AnalogMode;
use leptos::prelude::*;

use super::band_track::BandTrack;
use super::{mode_key, mode_no};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ModeRow(index: usize, mode: &'static AnalogMode) -> impl IntoView {
  let no = mode_no(index);
  let key = mode_key(mode.abbr);

  view! {
    <article class="md-am-mode" data-mode=key>
      <span class="md-am-mode-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-am-mode-id">
        <h3 class="md-am-mode-name">{move || kt_tracked(mode.name)}</h3>
        <span class="md-am-mode-abbr md-mono">{move || kt_tracked(mode.abbr)}</span>
        <span class="md-am-emission-label">
          {move || t("knowledge.emission-type")}
        </span>
        <span class="md-am-emission md-mono">{move || kt_tracked(mode.emission)}</span>
      </div>
      <div class="md-am-mode-readout">
        <span class="md-am-bw-label">
          {move || t("knowledge.am-bandwidth-label")}
        </span>
        <span class="md-am-bw-value md-mono">
          {move || kt_tracked(mode.bandwidth)}
        </span>
      </div>
      <div class="md-am-bw">
        <BandTrack bandwidth=mode.bandwidth />
      </div>
      <div class="md-am-mode-text">
        <div class="md-am-field md-am-field--desc">
          <span class="md-am-field-label">{move || t("radio.notes")}</span>
          <p class="md-am-field-value">{move || kt_tracked(mode.desc)}</p>
        </div>
        <div class="md-am-field">
          <span class="md-am-field-label">{move || t("knowledge.features")}</span>
          <p class="md-am-field-value">{move || kt_tracked(mode.pros)}</p>
        </div>
        <div class="md-am-field">
          <span class="md-am-field-label">
            {move || t("knowledge.typical-use")}
          </span>
          <p class="md-am-field-value">{move || kt_tracked(mode.usage)}</p>
        </div>
      </div>
    </article>
  }
}
