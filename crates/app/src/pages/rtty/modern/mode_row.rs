//! 一条模式行：序号 + 身份带（名称 / 别名 / 族标签）+ 读数带 +
//! 速度轨道或弱信号定性轨道 + 说明原文。
//!
//! 三个字段来自 `ham_web_core::rtty::RTTY_MODES` 同一条记录；族、波特与轨道形状由
//! `RTTY_MODE_META` 派生，序号与轨道是装饰（`aria-hidden`），说明原文才是语义来源。

use ham_web_core::rtty::{ModeShape, RTTY_MODE_META, RTTY_MODES, RTTY_SPEED_TICKS, rt_speed_pct};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{MODE_TEXT, family_key, readout_value};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{flag_attr, left_style};

#[component]
pub(super) fn ModeRow(index: usize) -> impl IntoView {
  let (name, alias, desc) = RTTY_MODES[index];
  let meta = &RTTY_MODE_META[index];
  let text = &MODE_TEXT[index];
  let no = format_ordinal(index);
  let mode_key = name.to_ascii_lowercase();
  let label_id = format!("md-rt-mode-{}", index + 1);
  let family = meta.family;
  let family_label_key = family_key(family);
  let readout_baud = meta.baud;
  let readout_value_key = text.value_key;

  let bar = match meta.shape {
    ModeShape::BaudTrack => {
      let grids = RTTY_SPEED_TICKS
        .iter()
        .map(|&(baud, major)| {
          view! {
            <i
              class="md-rt-grid"
              data-major=flag_attr(major)
              style=left_style(rt_speed_pct(baud))
              aria-hidden="true"
            ></i>
          }
        })
        .collect_view();
      let pct = meta.baud.map_or(0.0, rt_speed_pct);
      view! {
        <span class="md-rt-track" aria-hidden="true">
          {grids}
          <i class="md-rt-bar" style=left_style(pct)></i>
        </span>
      }
      .into_any()
    }
    ModeShape::Cycle => view! {
      <span class="md-rt-cycle" aria-hidden="true">
        <i class="md-rt-cycle-cap"></i>
        <i class="md-rt-cycle-line"></i>
        <em class="md-rt-cycle-label md-mono">{move || t("knowledge.rt-cycle-value")}</em>
        <i class="md-rt-cycle-line"></i>
        <i class="md-rt-cycle-cap"></i>
      </span>
    }
    .into_any(),
    ModeShape::Frame => {
      let cells = (0..12)
        .map(|cell| {
          view! { <i data-hit=flag_attr(cell == 4 || cell == 5)></i> }
        })
        .collect_view();
      view! {
        <span class="md-rt-frame-wrap" aria-hidden="true">
          <span class="md-rt-frame">{cells}</span>
          <em class="md-rt-frame-label md-mono">
            {move || t("knowledge.rt-frame-label")}
          </em>
        </span>
      }
      .into_any()
    }
  };

  view! {
    <article
      class="md-rt-mode"
      data-family=family.key()
      data-mode=mode_key
      aria-labelledby=label_id.clone()
    >
      <span class="md-rt-mode-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-rt-mode-id">
        <h3 class="md-rt-mode-name" id=label_id.clone()>
          {move || kt_tracked(name)}
        </h3>
        <span class="md-rt-mode-alias">{move || kt_tracked(alias)}</span>
        <span class="md-rt-mode-family md-mono">{move || t(family_label_key)}</span>
      </div>
      <div class="md-rt-mode-readout">
        <span class="md-rt-readout-label">{move || t(text.label_key)}</span>
        <span class="md-rt-readout-value md-mono">
          {move || readout_value(readout_baud, readout_value_key)}
        </span>
        <span class="md-rt-readout-sub">{move || t(text.sub_key)}</span>
      </div>
      <div class="md-rt-mode-bar">{bar}</div>
      <div class="md-rt-mode-text">
        <p class="md-rt-desc">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
