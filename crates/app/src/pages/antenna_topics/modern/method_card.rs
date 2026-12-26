//! 04 一张测量卡：英文小标 → 名称 → 原文方法复述；远场卡底部带误差来源胶囊。

use leptos::prelude::*;

use super::labels::{
  METHOD_CHIP_KEYS, METHOD_NAME_KEYS, METHOD_TAG_KEYS, METHOD_TEXT_KEYS, METHOD_TONES,
};
use crate::i18n::t;

#[component]
pub(super) fn AtpMethodCard(index: usize) -> impl IntoView {
  let (Some(tag_key), Some(name_key), Some(text_key), Some(&tone)) = (
    METHOD_TAG_KEYS.get(index).copied(),
    METHOD_NAME_KEYS.get(index).copied(),
    METHOD_TEXT_KEYS.get(index).copied(),
    METHOD_TONES.get(index),
  ) else {
    return ().into_any();
  };
  let chips = (index == 2).then(|| {
    view! {
      <div class="md-atp-mchips">
        {METHOD_CHIP_KEYS
          .iter()
          .map(|&key| view! { <span>{move || t(key)}</span> })
          .collect_view()}
      </div>
    }
  });

  view! {
    <article class="md-atp-method" data-tone=tone>
      <span class="md-mono">{move || t(tag_key)}</span>
      <h3>{move || t(name_key)}</h3>
      <p>{move || t(text_key)}</p>
      {chips}
    </article>
  }
  .into_any()
}
