//! 一张方式卡：编码 + 类别 + 峰值 / 路径剖面 / 名称（`h4`）+ 英文路径名 /
//! 原理整句 / 特点整句 + 读法键。
//!
//! 名称、原理与特点取自 `SPECIAL_MODES[mode]`（逐字）；编码、类别、英文、读法键与
//! 剖面形态取自 `SP_MODE_META[mode]`；组色与峰值层名取自所属 `SP_GROUPS[group]`。
//! 剖面只表达路径形态，不表示频率、距离、仰角或链路预算。

use ham_web_core::special_prop::{SP_GROUPS, SP_MODE_META, SPECIAL_MODES};
use leptos::prelude::*;

use super::trace::SpTrace;
use super::{peak_text, translated};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SpModeCard(mode: usize, group: usize) -> impl IntoView {
  let (name, principle, feature) = SPECIAL_MODES[mode];
  let meta = &SP_MODE_META[mode];
  let layer = &SP_GROUPS[group];
  let peak = layer.peak;
  let keys = meta
    .keys
    .iter()
    .map(|&key| view! { <span class="md-sp-key">{translated(key)}</span> })
    .collect_view();

  view! {
    <article class="md-sp-card" data-mode=meta.trace.as_str() data-tone=layer.tone.as_str()>
      <div class="md-sp-card-top">
        <span class="md-sp-card-code md-mono">{meta.code}</span>
        <span class="md-sp-card-class">{translated(meta.klass)}</span>
        <span class="md-sp-card-peak md-mono">
          {move || peak_text(&kt_tracked(peak))}
        </span>
      </div>
      <div class="md-sp-trace" aria-hidden="true">
        <SpTrace kind=meta.trace />
      </div>
      <div class="md-sp-card-body">
        <div class="md-sp-card-title-row">
          <h4>{translated(name)}</h4>
          <span class="md-sp-card-en md-mono">{meta.en}</span>
        </div>
        <p class="md-sp-principle">
          <span class="md-sp-k md-mono">{move || t("common.principle")}</span>
          <span>{translated(principle)}</span>
        </p>
        <div class="md-sp-feature" data-pointer=meta.pointer.then_some("1")>
          <span class="md-sp-k md-mono">{move || t("knowledge.features")}</span>
          <p>{translated(feature)}</p>
          <div class="md-sp-keys">{keys}</div>
        </div>
      </div>
    </article>
  }
}
