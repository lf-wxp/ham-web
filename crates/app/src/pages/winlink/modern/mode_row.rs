//! 一行调制方式（M01–M06）：编号 / 方式 / 介质牌 / 类型 / 说明 / 摘词。
//!
//! 方式、类型与说明来自 `WINLINK_MODES`（类型与说明经 `kt_tracked` 走知识库词典）；
//! 介质牌为空时写「介质未注明」虚线牌，不补 HF 或 VHF。

use ham_web_core::winlink::{WINLINK_MODE_META, WINLINK_MODES};
use leptos::prelude::*;

use super::keys::WinlinkKeyChips;
use super::labels::keys_aria_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn WinlinkModeRow(index: usize) -> impl IntoView {
  let (name, kind, text) = WINLINK_MODES[index];
  let meta = WINLINK_MODE_META[index];
  let key = meta.key;
  let no = meta.no;
  let group = meta.group;
  let band = meta.band;

  let band_node = if band.is_empty() {
    view! {
      <span class="md-wlk-mode-band md-mono" data-empty="1">
        {move || t("knowledge.wlk-band-empty")}
      </span>
    }
    .into_any()
  } else {
    view! { <span class="md-wlk-mode-band md-mono">{band}</span> }.into_any()
  };

  view! {
    <article class="md-wlk-mode" data-key=key data-group=group>
      <div class="md-wlk-mode-id">
        <span class="md-wlk-mode-no md-mono" aria-hidden="true">{no}</span>
        <h4>{move || kt_tracked(name)}</h4>
        {band_node}
      </div>
      <p class="md-wlk-mode-type">{move || kt_tracked(kind)}</p>
      <p class="md-wlk-mode-text">{move || kt_tracked(text)}</p>
      <WinlinkKeyChips
        keys=meta.keys
        kind="mode"
        class="md-wlk-mode-keys"
        aria_label=Signal::derive(move || keys_aria_text(&kt_tracked(name)))
      />
    </article>
  }
}
