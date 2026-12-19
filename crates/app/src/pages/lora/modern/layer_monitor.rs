//! 页头身份梯：三种数据网技术自上而下按 AREDN → Meshtastic → LoRa 排列，
//! 给序号、角色 · 小标与法律身份；只做总览，不可点，窄屏（<720）整块收起。

use ham_web_core::lora_knowledge::LoraIdentity;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{IDENTITY_META, monitor_range_text};
use crate::i18n::t;

#[component]
pub(super) fn LayerMonitor() -> impl IntoView {
  let rows = LoraIdentity::ALL
    .into_iter()
    .rev()
    .map(|identity| {
      let index = identity.concept_index();
      let meta = &IDENTITY_META[index];
      let (name, _) = identity.concept();
      let no = format_ordinal(index);
      let role_key = meta.role_key;
      let identity_key = meta.identity_key;
      view! {
        <div class="md-lor-layer" role="listitem" data-tone=meta.tone>
          <span class="md-lor-layer-no md-mono" aria-hidden="true">{no}</span>
          <span class="md-lor-layer-dot" aria-hidden="true"></span>
          <div class="md-lor-layer-body">
            <b>{name}</b>
            <i>{move || format!("{} · {}", t(role_key), meta.meta)}</i>
          </div>
          <span class="md-lor-layer-id">{move || t(identity_key)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-lor-monitor">
      <div class="md-lor-monitor-head">
        <span>{move || t("knowledge.lor-monitor-title")}</span>
        <span class="md-mono">{move || monitor_range_text()}</span>
      </div>
      <div class="md-lor-stack" role="list" aria-label=move || t("knowledge.lor-monitor-aria")>
        {rows}
      </div>
      <p class="md-lor-monitor-note">{move || t("knowledge.lor-monitor-note")}</p>
    </div>
  }
}
