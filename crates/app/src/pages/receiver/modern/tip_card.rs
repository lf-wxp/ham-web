//! 03 接收调整的一张场景卡：编号 / 场景 / 英文微标 / 要点整句 / 动作与代价摘词。
//!
//! 要点整句经 `kt_tracked` 走知识库词典；场景、动作标签、动作、代价标签与代价都经
//! `labels.rs` 映射到三语词条，只从原句摘词。

use ham_web_core::receiver::{RCV_TIP_META, RECEIVER_TIPS};
use leptos::prelude::*;

use super::labels::{action_key, action_label_key, key_label_key, result_key, scene_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RcvTipCard(index: usize) -> impl IntoView {
  let text = RECEIVER_TIPS[index];
  let meta = RCV_TIP_META[index];
  let scene = scene_key(meta.scene);
  let action_label = action_label_key(meta.action_label);
  let action = action_key(meta.action);
  let key_label = key_label_key(meta.key_label);
  let result = result_key(meta.key);
  let no = meta.no;
  let scene_en = meta.scene_en;

  view! {
    <article class="md-rcv-tip" data-tone=meta.tone>
      <div class="md-rcv-tip-top">
        <span class="md-rcv-tip-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-rcv-tip-scene">{move || t(scene)}</h3>
        <span class="md-rcv-tip-en md-mono">{scene_en}</span>
      </div>
      <p class="md-rcv-tip-text">{move || kt_tracked(text)}</p>
      <div class="md-rcv-tip-foot">
        <span>
          <i class="md-mono">{move || t(action_label)}</i>
          <b>{move || t(action)}</b>
        </span>
        <span>
          <i class="md-mono">{move || t(key_label)}</i>
          <b>{move || t(result)}</b>
        </span>
      </div>
    </article>
  }
}
