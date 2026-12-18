//! 台面：音调 / 音量 / 试听 CQ + 播放回执 + 一行字符统计，全场共用。

use ham_web_core::koch::farnsworth;
use ham_web_core::morse::{DIGITS, LETTERS, PUNCTUATION};
use ham_web_core::morse_trainer::encode_text;
use leptos::prelude::*;

use super::{total_chars, use_studio};
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::morse_settings::use_morse_settings;
use crate::ui::{Button, Knob, Size, TextValue, Variant};

#[component]
pub(super) fn MorseBench() -> impl IntoView {
  let settings = use_morse_settings();
  let studio = use_studio();
  let playback = studio.playback;

  let tone_value = Signal::derive(move || f64::from(settings.settings.get().tone_hz));
  let volume_value =
    Signal::derive(move || (f64::from(settings.settings.get().volume) * 100.0).round());

  let preview = Callback::new(move |()| {
    let note = tf(
      "morse.playback-text-note",
      &["20", &studio.tone().to_string()],
    );
    let _ = studio.play(
      "CQ".to_owned(),
      &encode_text("CQ"),
      farnsworth(20.0, 20.0),
      note,
    );
  });

  let total = total_chars();

  view! {
    <ModernPanel
      class="md-morse-console"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("morse.bench-panel")
      meta=TextValue::i18n("morse.bench-meta")
    >
      <div class="md-morse-console-body">
        <div class="md-morse-console-controls">
          <Knob
            value=tone_value
            on_change=Callback::new(move |v: f64| settings.set_tone(v.round() as u32))
            min=300.0
            max=1200.0
            step=10.0
            label=TextValue::i18n("morse.tone")
            aria_label=TextValue::i18n("morse.tone")
            readout=Signal::derive(move || settings.settings.get().tone_hz.to_string())
            unit="Hz"
            aria_valuetext=Signal::derive(move || format!("{} Hz", settings.settings.get().tone_hz))
          />
          <Knob
            value=volume_value
            on_change=Callback::new(move |v: f64| settings.set_volume(v as f32 / 100.0))
            min=0.0
            max=100.0
            step=1.0
            label=TextValue::i18n("morse.volume-label")
            aria_label=TextValue::i18n("morse.volume-label")
            readout=Signal::derive(move || format!("{:.0}", settings.settings.get().volume * 100.0))
            unit="%"
            aria_valuetext=Signal::derive(move || format!("{:.0} %", settings.settings.get().volume * 100.0))
          />
          <div class="md-morse-console-actions">
            <Button
              variant=Variant::Outline
              size=Size::Sm
              class="md-morse-preview"
              aria_label=Signal::derive(move || t("morse.preview-cq-aria"))
              on_click=preview
            >
              <ModernIcon kind=MIcon::Volume class="md-morse-btn-icon" />
              {move || t("morse.preview-cq")}
            </Button>
            <div
              class="md-morse-playback"
              data-tone=move || if playback.get().is_some() { "playing" } else { "idle" }
              role="status"
              aria-live="polite"
            >
              <i aria-hidden="true"></i>
              <b>
                {move || match playback.get() {
                  Some(p) => tf("morse.playback-playing", &[&p.label]),
                  None => t("morse.phonetic-status-idle"),
                }}
              </b>
              <span>
                {move || match playback.get() {
                  Some(p) => p.note,
                  None => t("morse.playback-idle-note"),
                }}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div class="md-morse-statsline" role="group" aria-label=move || t("morse.stats-aria")>
        <span class="md-morse-statsline-item">
          <b class="md-mono">{LETTERS.len()}</b>
          <span>{move || t("morse.letters")}</span>
        </span>
        <span class="md-morse-statsline-item">
          <b class="md-mono">{DIGITS.len()}</b>
          <span>{move || t("morse.digits")}</span>
        </span>
        <span class="md-morse-statsline-item">
          <b class="md-mono">{PUNCTUATION.len()}</b>
          <span>{move || t("morse.stat-punctuation")}</span>
        </span>
        <span class="md-morse-statsline-item">
          <b class="md-mono">{total}</b>
          <span>{move || t("morse.total-characters")}</span>
        </span>
        <span class="md-morse-statsline-note">
          <span class="md-morse-note">{move || t("morse.bench-note")}</span>
        </span>
      </div>
    </ModernPanel>
  }
}
