//! 一条模式行：序号沟槽 + 身份带（名称 / 缩写 / 类型徽标）+ 带宽读数 +
//! 说明正文 + 10px 共用对数带宽轨道。
//!
//! 5 个字段全部来自 `ham_web_core::modes::DIGITAL_MODES` 同一条记录；
//! 序号与轨道是装饰（`aria-hidden`），原文读数才是语义来源。

use ham_web_core::modes::{DigitalMode, mode_family};
use leptos::prelude::*;

use super::mode_track::ModeTrack;
use super::{family_id, mode_key, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ModeRow(index: usize, mode: &'static DigitalMode) -> impl IntoView {
  let family = mode_family(mode);
  let tone = family_id(family);
  let key = mode_key(mode.abbr);
  let no = ordinal(index);
  let same = mode.name == mode.abbr;
  let name_class = if same {
    "md-dm-mode-name md-dm-mode-name--mono"
  } else {
    "md-dm-mode-name"
  };

  view! {
    <article class="md-dm-mode" data-family=tone data-mode=key>
      <span class="md-dm-mode-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-dm-mode-id">
        <h4 class=name_class>{move || kt_tracked(mode.name)}</h4>
        {(!same)
          .then(|| {
            view! {
              <span class="md-dm-mode-abbr md-mono">
                {move || kt_tracked(mode.abbr)}
              </span>
            }
          })}
        <span class="md-dm-kind" data-tone=tone>
          {move || kt_tracked(mode.kind)}
        </span>
      </div>
      <div class="md-dm-readout">
        <span class="md-dm-readout-label">{move || t("tools.bandwidth")}</span>
        <span class="md-dm-readout-value md-mono">
          {move || kt_tracked(mode.bandwidth)}
        </span>
      </div>
      <p class="md-dm-desc">{move || kt_tracked(mode.desc)}</p>
      <div class="md-dm-bar">
        <ModeTrack bandwidth=mode.bandwidth />
      </div>
    </article>
  }
}
