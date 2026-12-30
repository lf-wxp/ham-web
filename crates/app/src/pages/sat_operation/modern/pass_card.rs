//! 页头右栏过境窗：示意弧线 + 4 段相位条（1 : 2 : 2 : 1）+ 读图注。
//!
//! 相位条与 01 六拍的列宽对齐；相位只表示阅读顺序，不标时间、仰角或轨道。

use ham_web_core::sat_operation::SAT_PHASES;
use leptos::prelude::*;

use super::labels::phase_key;
use super::pass_svg::SoPassSvg;
use crate::i18n::t;

#[component]
pub(super) fn SoPassCard() -> impl IntoView {
  let phases = SAT_PHASES
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let tone = meta.tone;
      let range = meta.range;
      let short = meta.short;
      view! {
        <span role="listitem" data-tone=tone>
          <b class="md-mono">{range}</b>
          <i>{move || t(phase_key(index))}</i>
          <em class="md-mono">{short}</em>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-so-pass">
      <div class="md-so-pass-head">
        <span>{move || t("knowledge.so-pass-title")}</span>
        <span class="md-mono">{move || t("knowledge.dcm-fig-tag")}</span>
      </div>
      <SoPassSvg />
      <div
        class="md-so-pass-phases"
        role="list"
        aria-label=move || t("knowledge.so-pass-phases-aria")
      >
        {phases}
      </div>
      <p class="md-so-pass-note">{move || t("knowledge.so-pass-note")}</p>
    </div>
  }
}
