//! 一张选用要点场景卡：编号 / 场景 / 器件 chip / 要防 / 原文整句 / 摘词。
//!
//! 场景、要防与摘词从原句摘出并映射到界面词条；器件名与原文整句经 `kt_tracked`
//! 走知识库词典。卡片上方 2px 色条区分四个场景，不补原文没有的推荐或顺序。

use ham_web_core::filters::{FILTER_SELECT_META, FILTER_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{guard_key, scene_key, select_key_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FltSelectCard(index: usize) -> impl IntoView {
  let meta = FILTER_SELECT_META[index];
  let tip = FILTER_TIPS[index];
  let tone = meta.tone;
  let device = meta.device;
  let scene = scene_key(index);
  let guard = guard_key(index);
  let no = format_ordinal(index);
  let keys = (0..meta.keys.len())
    .map(|key_index| {
      let key = select_key_key(index, key_index);
      view! { <span>{move || t(key)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-flt-sel" data-tone=tone>
      <div class="md-flt-sel-top">
        <span class="md-flt-sel-no md-mono" aria-hidden="true">{no}</span>
        <b class="md-flt-sel-scene">{move || t(scene)}</b>
        <span class="md-flt-sel-device">{move || kt_tracked(device)}</span>
      </div>
      <div class="md-flt-sel-guard">
        <span class="md-flt-sel-guard-label md-mono">
          {move || t("knowledge.flt-guard-label")}
        </span>
        <b>{move || t(guard)}</b>
      </div>
      <p class="md-flt-sel-text">{move || kt_tracked(tip)}</p>
      <div class="md-flt-sel-keys">{keys}</div>
    </article>
  }
}
