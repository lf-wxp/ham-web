//! 02 一张替代做法卡：标签（TRAP / FAN / LINK / TUNER）→ 名称 → 说明 → 一句代价。

use ham_web_core::antenna_topics::AtpTrapChoice;
use leptos::prelude::*;

use super::labels::{CHOICE_NAME_KEYS, CHOICE_NOTE_KEYS, CHOICE_TEXT_KEYS};
use crate::i18n::t;

#[component]
pub(super) fn AtpTrapChoiceCard(index: usize, choice: &'static AtpTrapChoice) -> impl IntoView {
  let (Some(name_key), Some(text_key), Some(note_key)) = (
    CHOICE_NAME_KEYS.get(index).copied(),
    CHOICE_TEXT_KEYS.get(index).copied(),
    CHOICE_NOTE_KEYS.get(index).copied(),
  ) else {
    return ().into_any();
  };

  view! {
    <article class="md-atp-choice" data-tone=choice.tone>
      <span class="md-atp-choice-tag md-mono">{choice.tag}</span>
      <h3>{move || t(name_key)}</h3>
      <p>{move || t(text_key)}</p>
      <i>{move || t(note_key)}</i>
    </article>
  }
  .into_any()
}
