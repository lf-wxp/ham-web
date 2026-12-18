//! 像素风麦克风 CW 解码面板。

use leptos::prelude::*;

use super::super::microphone::{Microphone, Status};
use crate::i18n::{t, tf};
use crate::ui::{
  BarMeter, BarSize, Button, Input, ProgressTone, Size, Slider, Variant, card_title_class,
};
use crate::util::copy_text;

#[component]
pub fn CwDecoder() -> impl IntoView {
  let mic = Microphone::new();
  let Microphone {
    supported,
    status,
    error,
    tone,
    text,
    pending,
    wpm,
    level,
    keyed,
    ..
  } = mic;
  let target = RwSignal::new(String::new());

  view! {
    <section class=crate::kit::card_class() aria-labelledby="cw-decoder-title">
      <div class="flex flex-wrap items-center gap-3 border-b px-4 py-3">
        <div class="mr-auto">
          <h2 id="cw-decoder-title" class=card_title_class("")>{move || t("morse.cw-decoding-microphone")}</h2>
          <p class="text-xs text-muted-foreground">{move || t("morse.hold-the-microphone-near")}</p>
        </div>
        <Button
          variant=Variant::Default
          size=Size::Sm
          disabled=Signal::derive(move || !supported || status.get() == Status::Starting)
          on_click=Callback::new(move |_| mic.toggle())
        >
          {move || mic.button_text()}
        </Button>
      </div>
      <div class="space-y-3 p-4">
        {(!supported).then(|| view! {
          <p role="alert" class="text-sm text-gold-text">{move || t("morse.this-browser-cannot-access")}</p>
        })}
        {move || error.get().map(|e| view! { <p role="alert" class="text-sm text-hp-text">{e}</p> })}
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <label class="inline-flex items-center gap-2">
            {move || t("morse.tone")}
            <Slider
              value=Signal::derive(move || f64::from(tone.get()))
              on_change=Callback::new(move |v: f64| mic.set_tone(v.round() as u32))
              min=300.0
              max=1200.0
              step=10.0
              class="w-32"
              aria_label=Signal::derive(move || t("morse.tone-frequency"))
              aria_valuetext=Signal::derive(move || format!("{} Hz", tone.get()))
            />
            <span class="w-14 tabular-nums text-foreground">{move || format!("{} Hz", tone.get())}</span>
          </label>
          <span class="inline-flex items-center gap-1.5">
            <span
              class=move || if keyed.get() { "h-2.5 w-2.5 bg-win/70" } else { "h-2.5 w-2.5 bg-muted-foreground/30" }
              aria-hidden="true"
            ></span>
            {move || t("morse.key")}
          </span>
          // `div` 而不是 `span`：`BarMeter` 渲染 `<div>`，span 包 div 是非法嵌套。
          <div class="inline-flex items-center gap-1.5">
            {move || t("morse.level")}
            <BarMeter
              value=Signal::derive(move || f64::from(level.get()) * 100.0)
              size=BarSize::Sm
              class="w-24"
            />
          </div>
          <span class="tabular-nums" data-testid="cw-wpm">
            {move || if text.with(String::is_empty) { t("morse.speed") } else { tf("common.speed-wpm-approx", &[&format!("{:.0}", wpm.get())]) }}
          </span>
        </div>
        <div
          role="log"
          aria-label=move || t("morse.decoded-result")
          class="min-h-24 whitespace-pre-wrap break-all bg-inset p-3 font-mono text-sm leading-relaxed"
        >
          {move || text.get()}
          <span class="text-muted-foreground">{move || pending.get()}</span>
          {move || (text.with(String::is_empty) && pending.with(String::is_empty)).then(|| view! {
            <span class="text-muted-foreground">{move || if status.get() == Status::Listening { t("morse.listening") } else { t("morse.the-decoded-result-appears") }}</span>
          })}
        </div>
        <div class="space-y-2">
          <label class="flex items-center gap-2 text-xs text-muted-foreground">
            {move || t("morse.reference-text")}
            <Input
              value=target
              on_change=Callback::new(move |v: String| target.set(v))
              placeholder=Signal::derive(move || t("morse.enter-target-text-and"))
              class="h-8 min-w-0 flex-1 px-2 font-mono uppercase"
            />
          </label>
          {move || {
            let matched = ham_web_core::cw_decoder::match_reference(&target.get(), &text.get());
            if matched.total == 0 {
              return ().into_any();
            }
            view! {
              <div class="flex items-center gap-2 text-xs text-muted-foreground">
                <span class="tabular-nums">{tf("common.matched", &[&matched.matched.to_string(), &matched.total.to_string()])}</span>
                <BarMeter
                  value=matched.percent()
                  tone=ProgressTone::Green
                  size=BarSize::Sm
                  class="flex-1"
                />
              </div>
            }.into_any()
          }}
        </div>
        <div class="flex gap-2">
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| mic.clear())
          >{move || t("learning.clear")}</Button>
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| text.with_untracked(|t| copy_text(t.trim())))
          >{move || t("morse.copy")}</Button>
        </div>
      </div>
    </section>
  }
}
