//! 发报练习：目标类型单字符 / 单词 / 呼号，按住电键拍发（带侧音），短按 < 200 ms 为点、
//! 长按为划；估算 WPM 与节奏分，判定 / 重拍 / 下一题；统计写入 `morse-send`。

use ham_web_core::morse_trainer::{SendRound, SendTarget, send_accuracy};
use leptos::prelude::*;

use super::super::drills::use_send;
use super::super::morse_key::MorseKey;
use super::MorseTape;
use super::store::use_store;
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::morse_settings::use_morse_settings;
use crate::ui::{Button, Chip, ChipGroup, Size, TextValue, Variant};

#[component]
pub(super) fn MorseSend() -> impl IntoView {
  let store = use_store();
  let settings = use_morse_settings();
  let stats = store.send;
  let streak = store.send_streak;
  let drill = use_send(stats, streak, move || store.save_send());
  let round = drill.round;

  view! {
    <div class="md-morse-stage-head">
      <div>
        <h3>{move || t("morse.sending-practice")}</h3>
        <p>{move || t("morse.send-meta")}</p>
      </div>
    </div>

    <div class="md-morse-send-config">
      <div class="md-morse-opts">
        <span class="md-morse-opt-label">{move || t("morse.target-type")}</span>
        <ChipGroup
          value=Signal::derive(move || drill.kind.get().label().to_owned())
          on_change=drill.change_kind
          aria_label=Signal::derive(move || t("morse.target-type"))
        >
          {SendTarget::ALL
            .iter()
            .map(|&kind| {
              view! {
                <Chip sm=true value=kind.label().to_owned()>
                  {move || core_text_tracked(kind.label())}
                </Chip>
              }
            })
            .collect_view()}
        </ChipGroup>
      </div>
      <span class="md-morse-note">{move || t("morse.send-rating-note")}</span>
    </div>

    <div class="md-morse-send-display">
      <div class="md-morse-send-target">
        <span class="md-label">{move || t("morse.target")}</span>
        <b class="md-mono">{move || round.with(|r| r.target().to_owned())}</b>
      </div>
      <div class="md-morse-send-marks">
        <span class="md-label">{move || t("morse.send-marks-label")}</span>
        <span data-testid="send-marks">
          {move || {
            let m = round.with(|r| r.marks().to_owned());
            if m.is_empty() {
              view! { <span class="md-morse-send-marks-empty">{move || t("morse.send-marks-empty")}</span> }.into_any()
            } else {
              view! { <MorseTape code=Signal::stored(m) inline=true /> }.into_any()
            }
          }}
        </span>
      </div>
      <span class="md-morse-note">
        {move || {
          let hz = settings.settings.get().tone_hz;
          tf("morse.send-hint", &[&hz.to_string()])
        }}
      </span>
    </div>

    <div class="md-morse-send-main">
      <MorseKey
        class="md-morse-key--send"
        active=drill.pressing
        aria_label=TextValue::i18n("morse.send-key-aria")
        on_down=drill.on_down
        on_up=drill.on_up
      >
        <ModernIcon kind=MIcon::Play />
        <span class="md-morse-key-label">{move || t("morse.hold-to-send")}</span>
      </MorseKey>
      <div class="md-morse-send-readout">
        <span class="md-label">{move || t("morse.send-live-label")}</span>
        <div class="md-morse-send-readout-row">
          <span class="md-mono">
            {move || {
              let k = round.with(SendRound::keying);
              match k.wpm() {
                Some(w) => tf("morse.wpm-approx", &[&format!("{w:.0}")]),
                None => t("morse.wpm-idle"),
              }
            }}
          </span>
          <span class="md-mono">
            {move || {
              let k = round.with(SendRound::keying);
              match k.rhythm_score() {
                Some(score) => tf("morse.send-rhythm-value", &[&format!("{score:.0}")]),
                None => t("morse.send-rhythm-idle"),
              }
            }}
          </span>
        </div>
        <div class="md-morse-input-row">
          <Button
            variant=Variant::Default
            size=Size::Sm
            disabled=drill.judge_disabled
            on_click=drill.judge
          >
            {move || t("morse.judgement")}
          </Button>
          <Button variant=Variant::Outline size=Size::Sm on_click=drill.clear>
            {move || t("morse.re-key")}
          </Button>
          <Button variant=Variant::Ghost size=Size::Sm on_click=drill.next>
            {move || t("exam.next")}
          </Button>
        </div>
        <div
          class="md-morse-verdict"
          data-tone=move || match round.with(SendRound::feedback) {
            None => "idle",
            Some(true) => "right",
            Some(false) => "wrong",
          }
          role="status"
          aria-live="polite"
        >
          {move || round.with(|r| match r.feedback() {
            None => t("morse.send-verdict-idle"),
            Some(true) => tf("morse.send-verdict-right", &[r.target(), r.expected()]),
            Some(false) => tf("morse.send-verdict-wrong", &[r.expected()]),
          })}
          {move || round.with(|r| {
            (r.feedback() == Some(false)).then(|| {
              view! { " " <MorseTape code=Signal::stored(r.expected().to_owned()) inline=true /> }
            })
          })}
        </div>
      </div>
    </div>

    <div class="md-morse-send-stats">
      <span class="md-morse-score" data-tone="right">
        <i aria-hidden="true"></i>
        {move || t("exam.correct-label")}
        <b class="md-mono">{move || stats.get().correct}</b>
      </span>
      <span class="md-morse-score" data-tone="wrong">
        <i aria-hidden="true"></i>
        {move || t("exam.wrong-label")}
        <b class="md-mono">{move || stats.get().wrong}</b>
      </span>
      <span class="md-morse-score">
        <i aria-hidden="true"></i>
        {move || t("learning.accuracy")}
        <b class="md-mono">{move || format!("{:.0}", stats.with(send_accuracy))}</b>
        <span>"%"</span>
      </span>
      <span class="md-morse-score">
        <i aria-hidden="true"></i>
        {move || t("rpg.combo-label")}
        <b class="md-mono">{move || streak.get()}</b>
      </span>
      <span class="md-morse-score">
        <i aria-hidden="true"></i>
        {move || t("morse.stat-best-streak")}
        <b class="md-mono">{move || stats.get().best_streak}</b>
      </span>
      <Button variant=Variant::Ghost size=Size::Sm on_click=drill.reset_stats>
        {move || t("morse.reset")}
      </Button>
    </div>
  }
}
