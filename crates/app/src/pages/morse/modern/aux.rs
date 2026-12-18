//! 三项听抄：缩语速答 + 单词抄收并排，麦克风 CW 解码通栏。

use leptos::prelude::*;

use super::abbrev_quiz::MorseAbbrev;
use super::decoder::MorseDecoder;
use super::word_copy::MorseWordCopy;
use crate::kit_modern::ModernSectionHead;
use crate::ui::TextValue;

#[component]
pub(super) fn MorseAux() -> impl IntoView {
  view! {
    <section class="md-morse-aux" id="morse-aux" tabindex="-1">
      <ModernSectionHead
        kicker=TextValue::i18n("morse.aux-kicker")
        title=TextValue::i18n("morse.aux-title")
        note=TextValue::i18n("morse.aux-note")
      />
      <div class="md-morse-aux-grid">
        <MorseAbbrev />
        <MorseWordCopy />
      </div>
      <MorseDecoder />
    </section>
  }
}
