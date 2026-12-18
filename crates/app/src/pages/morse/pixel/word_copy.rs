use ham_web_core::koch::farnsworth;
use ham_web_core::morse_trainer::encode_text;
use leptos::prelude::*;

use crate::icons::{Icon, IconKind};
use crate::morse_audio::play_morse_timed_with;
use crate::morse_settings::use_morse_settings;
use crate::ui::{Button, Input, Variant};

use super::super::drills::{WORD_COPY_WPM, WordCopyDrill, use_word_copy};
use crate::i18n::{t, tf};

/// CW 单词抄收：播放一个常用单词/缩语的莫尔斯音，抄收并拼出。
#[component]
pub(super) fn WordCopy() -> impl IntoView {
  let settings = use_morse_settings();
  let drill = use_word_copy(move |word| {
    let _ = play_morse_timed_with(
      &encode_text(word),
      farnsworth(WORD_COPY_WPM, WORD_COPY_WPM),
      settings.tone_hz(),
      settings.volume(),
    );
  });
  let WordCopyDrill {
    word,
    input,
    feedback,
    correct,
    wrong,
    ..
  } = drill;

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>
        {move || t("morse.word-copying")}
        <span class="ml-2 text-xs font-normal text-muted-foreground">{move || t("morse.listen-to-morse-for")}</span>
      </h2>
      <div class="space-y-4 p-4">
        <div class=crate::kit::tile_class("flex flex-col items-center gap-3 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("morse.tap-play-then-type")}</div>
          <Button on_click=drill.play>
            <Icon kind=IconKind::Volume2 class="size-6" />
            {move || t("morse.play")}
          </Button>
        </div>
        <Input
          placeholder=Signal::derive(move || t("morse.type-the-word-you"))
          aria_label=Signal::derive(move || t("morse.copy-input"))
          value=input
          on_change=Callback::new(move |v: String| input.set(v))
          on_enter=Callback::new(move |()| drill.check.run(()))
          class="font-mono uppercase"
        />
        <div class="flex flex-wrap items-center gap-3">
          {move || {
            if feedback.get().is_none() {
              view! {
                <Button
                  variant=Variant::Default
                  class="h-10"
                  on_click=drill.check
                >{move || t("morse.check")}</Button>
              }
              .into_any()
            } else {
              let ok = feedback.get().unwrap_or(false);
              let hint = if ok {
                t("learning.correct")
              } else {
                tf("common.the-answer-is", &[word.get()])
              };
              view! {
                <span class=if ok { "text-sm text-win-text" } else { "text-sm text-hp-text" }>
                  {hint}
                </span>
                <Button
                  variant=Variant::Default
                  class="h-10"
                  on_click=drill.next
                >{move || t("exam.next")}</Button>
              }
              .into_any()
            }
          }}
          <Button
            variant=Variant::Outline
            class="h-10"
            on_click=drill.play
          >{move || t("morse.replay-button")}</Button>
          <span class="ml-auto text-xs text-muted-foreground">
            {move || t("common.correct-label")} <span class="tabular-nums text-foreground">{move || correct.get()}</span>
            {move || t("common.wrong-label")} <span class="tabular-nums text-foreground">{move || wrong.get()}</span>
          </span>
        </div>
      </div>
    </section>
  }
}
