//! 一条模式行：序号 + 身份（名称 / 族标签）+ 读数（分辨率 · 时长）+ 0–270 秒时间条 + 说明。
//!
//! 三个字段来自 `ham_web_core::sstv::SSTV_MODES` 同一条记录；族与秒数由
//! `SSTV_MODE_META` 派生，序号与时间条是装饰（`aria-hidden`），说明原文才是语义来源。

use ham_web_core::sstv::{SSTV_MODE_META, SSTV_MODES, SSTV_TIME_TICKS, sstv_time_pct};
use leptos::prelude::*;

use super::{family_key, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{flag_attr, left_style};

#[component]
pub(super) fn ModeRow(index: usize) -> impl IntoView {
  let (name, res, desc) = SSTV_MODES[index];
  let meta = &SSTV_MODE_META[index];
  let family = meta.family;
  let no = ordinal(index);
  let label_id = format!("md-sv-mode-{}", index + 1);

  let grids = SSTV_TIME_TICKS
    .iter()
    .map(|&(seconds, major)| {
      view! {
        <i
          class="md-sv-grid"
          data-major=flag_attr(major)
          style=left_style(sstv_time_pct(f64::from(seconds)))
          aria-hidden="true"
        ></i>
      }
    })
    .collect_view();
  let pct = sstv_time_pct(f64::from(meta.seconds));
  let bar_style = format!("width:{pct:.2}%");

  view! {
    <article
      class="md-sv-mode"
      data-family=family.key()
      aria-labelledby=label_id.clone()
    >
      <span class="md-sv-mode-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-sv-mode-id">
        <h3 class="md-sv-mode-name" id=label_id.clone()>
          {move || kt_tracked(name)}
        </h3>
        <span class="md-sv-mode-family md-mono">{move || t(family_key(family))}</span>
      </div>
      <div class="md-sv-mode-readout">
        <span class="md-sv-readout-label">{move || t("knowledge.sv-readout-label")}</span>
        <span class="md-sv-readout-value md-mono">{move || kt_tracked(res)}</span>
      </div>
      <div class="md-sv-mode-bar">
        <span class="md-sv-track" aria-hidden="true">
          {grids}
          <i class="md-sv-bar" style=bar_style></i>
        </span>
      </div>
      <div class="md-sv-mode-text">
        <p class="md-sv-desc">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
