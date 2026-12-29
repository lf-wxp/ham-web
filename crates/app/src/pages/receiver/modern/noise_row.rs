//! 02 噪声链的一行：N 编号 / 术语 / 英文微标 / 读法标签 / ƒ 公式标记 / 说明。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；`**噪声底**` 的字面星号原样保留，
//! 不转 Markdown、不改写原句。

use ham_web_core::receiver::{NOISE_BASICS, RCV_NOISE_META};
use leptos::prelude::*;

use super::labels::noise_tag_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RcvNoiseRow(index: usize) -> impl IntoView {
  let (term, desc) = NOISE_BASICS[index];
  let meta = RCV_NOISE_META[index];
  let no = meta.no;
  let en = meta.en;
  let tag_key = noise_tag_key(meta.tag);

  view! {
    <li class="md-rcv-noise-row" data-tone=meta.tone>
      <span class="md-rcv-noise-node md-mono" aria-hidden="true">{no}</span>
      <div class="md-rcv-noise-main">
        <div class="md-rcv-noise-head">
          <h3 class="md-rcv-noise-term">{move || kt_tracked(term)}</h3>
          <span class="md-rcv-noise-en md-mono">{en}</span>
          <span class="md-rcv-noise-tag">{move || t(tag_key)}</span>
          {meta
            .formula
            .then(|| {
              view! { <span class="md-rcv-noise-fx md-mono" aria-hidden="true">"ƒ"</span> }
            })}
        </div>
        <p class="md-rcv-noise-desc">{move || kt_tracked(desc)}</p>
      </div>
    </li>
  }
}
