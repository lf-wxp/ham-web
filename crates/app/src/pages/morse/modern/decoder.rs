//! 现代风麦克风 CW 解码面板。
//! 音调 300–1200 Hz、按键灯、相对电平、WPM、参考文本逐位匹配、清空 / 复制；
//! 无媒体设备与权限拒绝都只给局部错误回执，不禁用整页。

use leptos::prelude::*;

use super::super::microphone::{Microphone, Status};
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanel;
use crate::ui::{
  BarMeter, BarSize, Button, Field, Input, Knob, ProgressTone, Size, TextValue, Variant,
};
use crate::util::{copy_text, unique_id};

#[component]
pub(super) fn MorseDecoder() -> impl IntoView {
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
  let target_id = unique_id("morse-decoder-target");

  let state_tone = move || {
    if error.get().is_some() {
      "red"
    } else {
      match status.get() {
        Status::Listening => "blue",
        Status::Idle | Status::Starting => "gold",
      }
    }
  };
  let state_title = move || {
    if error.get().is_some() {
      t("morse.decoder-error-label")
    } else {
      match status.get() {
        Status::Idle => t("morse.decoder-idle"),
        Status::Starting => t("morse.requesting-microphone"),
        Status::Listening => t("morse.decoder-listening"),
      }
    }
  };
  let state_note = move || {
    if error.get().is_some() {
      String::new()
    } else {
      match status.get() {
        Status::Idle => t("morse.decoder-idle-note"),
        Status::Starting => t("morse.please-wait"),
        Status::Listening => t("morse.decoder-listening-note"),
      }
    }
  };
  let speed_text = move || {
    if text.with(String::is_empty) {
      t("morse.wpm-idle")
    } else {
      tf("morse.wpm-approx", &[&format!("{:.0}", wpm.get())])
    }
  };
  let match_metrics = Memo::new(move |_| {
    let matched = ham_web_core::cw_decoder::match_reference(&target.get(), &text.get());
    if matched.total == 0 {
      (tf("common.ratio", &["—", "0"]), 0.0)
    } else {
      (
        tf(
          "common.ratio",
          &[&matched.matched.to_string(), &matched.total.to_string()],
        ),
        matched.percent(),
      )
    }
  });

  view! {
    <ModernPanel
      class="md-morse-aux-panel"
      flush=true
      title=TextValue::i18n("morse.decoder-panel")
      meta=TextValue::i18n("morse.decoder-meta")
    >
      <div class="md-morse-decoder-head">
        <span
          class="md-morse-decoder-state"
          data-tone=state_tone
          role="status"
          aria-live="polite"
        >
          <i aria-hidden="true"></i>
          <b>{state_title}</b>
          <span>{state_note}</span>
        </span>
        <Button
          variant=Variant::Outline
          size=Size::Sm
          disabled=Signal::derive(move || !supported || status.get() == Status::Starting)
          on_click=Callback::new(move |_| mic.toggle())
        >
          {move || mic.button_text()}
        </Button>
      </div>
      {(!supported).then(|| {
        view! {
          <p role="alert" class="md-morse-decoder-error">
            {move || t("morse.this-browser-cannot-access")}
          </p>
        }
      })}
      {move || {
        error.get().map(|e| {
          view! {
            <p role="alert" class="md-morse-decoder-error">{e}</p>
          }
        })
      }}
      <div class="md-morse-decoder-body">
        <div class="md-morse-decoder-log">
          <span class="md-label">{move || t("morse.decoded-result")}</span>
          <div
            class="md-morse-decoder-log-box"
            role="log"
            aria-label=move || t("morse.decoded-result")
          >
            {move || text.get()}
            <span class="md-morse-decoder-pending">{move || pending.get()}</span>
            {move || {
              (text.with(String::is_empty) && pending.with(String::is_empty)).then(|| {
                view! {
                  <span class="md-morse-note">
                    {move || if status.get() == Status::Listening {
                      t("morse.listening")
                    } else {
                      t("morse.the-decoded-result-appears")
                    }}
                  </span>
                }
              })
            }}
          </div>
          <div class="md-morse-decoder-actions">
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| mic.clear())
            >
              {move || t("learning.clear")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| text.with_untracked(|t| copy_text(t.trim())))
            >
              {move || t("morse.copy")}
            </Button>
          </div>
        </div>
        <div class="md-morse-decoder-side">
          <Knob
            value=Signal::derive(move || f64::from(tone.get()))
            on_change=Callback::new(move |v: f64| mic.set_tone(v.round() as u32))
            min=300.0
            max=1200.0
            step=10.0
            label=TextValue::i18n("morse.tone")
            aria_label=TextValue::i18n("morse.tone")
            readout=Signal::derive(move || tone.get().to_string())
            unit="Hz"
            aria_valuetext=Signal::derive(move || format!("{} Hz", tone.get()))
          />
          <div class="md-morse-decoder-readouts">
            <span class="md-label">{move || t("morse.key")}</span>
            <i
              class="md-morse-lamp"
              data-on=move || keyed.get().then_some("1")
              aria-hidden="true"
            ></i>
            <span class="md-label">{move || t("morse.level")}</span>
            <BarMeter
              value=Signal::derive(move || f64::from(level.get()) * 100.0)
              tone=Signal::stored(ProgressTone::Accent)
              size=BarSize::Sm
            />
            <span class="md-label">{move || t("radio.speed")}</span>
            <span class="md-mono" data-testid="cw-wpm">{speed_text}</span>
          </div>
          <Field label=TextValue::i18n("morse.reference-text-label") r#for=target_id.clone()>
            <Input
              id=target_id.clone()
              value=target
              on_change=Callback::new(move |v: String| target.set(v))
              placeholder=Signal::derive(move || t("morse.reference-placeholder"))
              aria_label=Signal::derive(move || t("morse.reference-text-label"))
              autocomplete="off"
              spellcheck="false"
              class="md-morse-input md-mono"
            />
          </Field>
          <div class="md-morse-decoder-match">
            <span class="md-label">{move || t("morse.match-label")}</span>
            <span class="md-mono">{move || match_metrics.get().0.clone()}</span>
            <BarMeter
              value=Signal::derive(move || match_metrics.get().1)
              tone=Signal::stored(ProgressTone::Accent)
              size=BarSize::Sm
            />
          </div>
        </div>
      </div>
    </ModernPanel>
  }
}
