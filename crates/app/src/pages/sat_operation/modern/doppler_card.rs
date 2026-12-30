//! 一张多普勒要点卡：站点标签 / 方向符号 / 编号 / 派生标题 / 原文整句 / 摘词 chips。
//!
//! 站点与方向取自 core 元数据；标题是原句摘词；原文整句逐字经 `kt_tracked` 走知识库词典。

use ham_web_core::sat_operation::{DOPPLER_TIPS, SAT_DOPPLER_META};
use leptos::prelude::*;

use super::chips::SoChips;
use super::labels::doppler_title_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SoDopplerCard(index: usize) -> impl IntoView {
  let meta = SAT_DOPPLER_META[index];
  let title_key = doppler_title_key(index);

  view! {
    <article class="md-so-dop" data-tone=meta.tone role="listitem">
      <div class="md-so-dop-top">
        <span class="md-so-dop-station-tag md-mono">{meta.station}</span>
        <span class="md-so-dop-dir md-mono" aria-hidden="true">
          {meta.dir}
        </span>
        <span class="md-so-no md-mono">{meta.no}</span>
      </div>
      <b class="md-so-card-name">{move || t(title_key)}</b>
      <p>{move || kt_tracked(DOPPLER_TIPS[index])}</p>
      <SoChips keys=meta.keys />
    </article>
  }
}
