//! 一张模式卡（V/u、U/v）：模式标签 / 编号 / 术语 / 原文说明 / 一对频段块 /
//! 摘词 chips。频段块只按原文落位 VHF / UHF 与 USB / LSB，不补具体频率。

use ham_web_core::sat_operation::{INVERT_RULES, SAT_INVERT_META};
use leptos::prelude::*;

use super::chips::SoChips;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SoModeCard(index: usize) -> impl IntoView {
  let (term, desc) = INVERT_RULES[index];
  let meta = SAT_INVERT_META[index];
  let no = format!("{:02}", index + 1);
  let up = meta.up;
  let down = meta.down;

  view! {
    <article class="md-so-mode" data-tone=meta.tone>
      <div class="md-so-mode-top">
        <span class="md-so-mode-tag md-mono">{meta.tag}</span>
        <span class="md-so-no md-mono" aria-hidden="true">
          {no}
        </span>
      </div>
      <b class="md-so-card-name">{move || kt_tracked(term)}</b>
      <p>{move || kt_tracked(desc)}</p>
      <div class="md-so-bands">
        <span class="md-so-band" data-side="tx">
          <b class="md-mono">{up}</b>
          <i>{move || t("radio.uplink")}</i>
          <em class="md-mono">"USB"</em>
        </span>
        <span class="md-so-bandswap md-mono" aria-hidden="true">
          "⇄"
        </span>
        <span class="md-so-band" data-side="rx">
          <b class="md-mono">{down}</b>
          <i>{move || t("radio.downlink")}</i>
          <em class="md-mono">"LSB"</em>
        </span>
      </div>
      <SoChips keys=meta.keys />
    </article>
  }
}
