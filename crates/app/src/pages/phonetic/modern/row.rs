//! 拼读册的一行：编号 / 字母 / 代表单词 / 音节读音 / 喇叭；整行是原生按钮，点击朗读。

use ham_web_core::phonetic::{PhoneticEntry, syllable_hint};
use leptos::prelude::*;

use super::row_number;
use crate::i18n::tf;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::speech::speak_en;

#[component]
pub(super) fn PhoneticRow(entry: &'static PhoneticEntry, index: usize) -> impl IntoView {
  let no = row_number(index);
  let pron = syllable_hint(entry.pronunciation);

  view! {
    <li class="md-phon-row-item">
      <button
        type="button"
        class="md-phon-row"
        aria-label=move || {
          tf(
            "morse.phonetic-row-aria",
            &[entry.letter, entry.word, entry.pronunciation, entry.word],
          )
        }
        on:click=move |_| speak_en(entry.word)
      >
        <span class="md-phon-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-phon-letter" aria-hidden="true">{entry.letter}</span>
        <span class="md-phon-word">{entry.word}</span>
        <span class="md-phon-pron md-mono" aria-hidden="true">{pron}</span>
        <span class="md-phon-play" aria-hidden="true">
          <ModernIcon kind=MIcon::Volume />
        </span>
      </button>
    </li>
  }
}
