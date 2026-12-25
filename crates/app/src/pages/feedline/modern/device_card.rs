//! 02 器件 / 条件卡：编号 + 标签 + 术语 + 原文 + 读法键。
//!
//! 术语与原文经 `kt_tracked` 走知识库词典；标签与读法键只做扫读提示。

use ham_web_core::feedline::MATCHING;
use leptos::prelude::*;

use super::{DEVICE_READS, DEVICE_TAGS, MATCH_TONES, index_no};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FlDeviceCard(index: usize) -> impl IntoView {
  let Some(&(term, text)) = MATCHING.get(index) else {
    return ().into_any();
  };
  let Some(&tag_key) = DEVICE_TAGS.get(index) else {
    return ().into_any();
  };
  let Some(&read_key) = DEVICE_READS.get(index) else {
    return ().into_any();
  };
  let Some(&tone) = MATCH_TONES.get(index) else {
    return ().into_any();
  };
  let no = index_no(index);

  view! {
    <article class="md-fl-device" data-tone=tone>
      <div class="md-fl-device-top">
        <span class="md-fl-device-no md-mono">{no}</span>
        <span class="md-fl-device-tag">{move || t(tag_key)}</span>
      </div>
      <h3>{move || kt_tracked(term)}</h3>
      <p>{move || kt_tracked(text)}</p>
      <div class="md-fl-card-key">
        <span>{move || t("knowledge.aa-label-read")}</span>
        <b class="md-mono">{move || t(read_key)}</b>
      </div>
    </article>
  }
  .into_any()
}
