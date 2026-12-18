//! 单词抄收：29 个 CW 常用词 / 缩语，18 WPM 播放；输入 / 检查 / 重播 / 下一题；
//! 正确 / 错误计数只在内存。

use ham_web_core::koch::farnsworth;
use ham_web_core::morse::COMMON_WORDS;
use ham_web_core::morse_trainer::encode_text;
use leptos::prelude::*;

use super::super::drills::{WORD_COPY_WPM, WordCopyDrill, use_word_copy};
use super::use_studio;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel};
use crate::ui::{Button, ButtonKind, Input, Size, TextValue, Variant};

#[component]
pub(super) fn MorseWordCopy() -> impl IntoView {
  let studio = use_studio();
  let drill = use_word_copy(move |word| {
    let note = tf(
      "morse.playback-text-note",
      &[&format!("{WORD_COPY_WPM:.0}"), &studio.tone().to_string()],
    );
    let _ = studio.play(
      t("morse.word-copying"),
      &encode_text(word),
      farnsworth(WORD_COPY_WPM, WORD_COPY_WPM),
      note,
    );
  });
  let WordCopyDrill {
    word,
    input,
    last_input,
    feedback,
    correct,
    wrong,
    ..
  } = drill;

  let meta = TextValue::from(Signal::derive(move || {
    tf("morse.word-meta", &[&COMMON_WORDS.len().to_string()])
  }));

  view! {
    <ModernPanel
      class="md-morse-aux-panel"
      flush=true
      title=TextValue::i18n("morse.word-copying")
      meta=meta
    >
      <div class="md-morse-drill">
        <div class="md-morse-word-top">
          <Button
            variant=Variant::Outline
            size=Size::Sm
            aria_label=Signal::derive(move || {
              tf("morse.word-play-aria", &[&format!("{WORD_COPY_WPM:.0}")])
            })
            on_click=drill.play
          >
            <ModernIcon kind=MIcon::Volume class="md-morse-btn-icon" />
            {move || t("morse.play-word")}
          </Button>
        </div>
        <form
          class="md-morse-input-row"
          on:submit=move |ev| {
            ev.prevent_default();
            drill.check.run(());
          }
        >
          <Input
            value=input
            on_change=Callback::new(move |v: String| input.set(v))
            placeholder=Signal::derive(move || t("morse.word-placeholder"))
            aria_label=Signal::derive(move || t("morse.copy-input"))
            autocomplete="off"
            spellcheck="false"
            class="md-morse-input md-mono"
          />
          <Button kind=ButtonKind::Submit variant=Variant::Default size=Size::Default>
            {move || t("morse.word-check")}
          </Button>
          <Button variant=Variant::Outline size=Size::Sm on_click=drill.play>
            {move || t("morse.replay-button")}
          </Button>
        </form>
        <div
          class="md-morse-verdict"
          data-tone=move || match feedback.get() {
            None => "idle",
            Some(true) => "right",
            Some(false) => "wrong",
          }
          role="status"
          aria-live="polite"
        >
          {move || match feedback.get() {
            None => t("morse.word-verdict-idle"),
            Some(true) => t("learning.correct"),
            Some(false) => tf(
              "morse.word-verdict-wrong",
              &[word.get(), &last_input.get()],
            ),
          }}
        </div>
        <div class="md-morse-drill-foot">
          <span class="md-morse-score" data-tone="right">
            <i aria-hidden="true"></i>
            {move || t("exam.correct-label")}
            <b class="md-mono">{move || correct.get()}</b>
          </span>
          <span class="md-morse-score" data-tone="wrong">
            <i aria-hidden="true"></i>
            {move || t("exam.wrong-label")}
            <b class="md-mono">{move || wrong.get()}</b>
          </span>
          <Button variant=Variant::Ghost size=Size::Sm on_click=drill.next>
            {move || t("exam.next")}
          </Button>
        </div>
      </div>
    </ModernPanel>
  }
}
