use ham_web_core::morse_trainer::{SendRound, SendTarget, send_accuracy};
use leptos::prelude::*;

use super::super::drills::use_send;
use super::super::morse_display;
use super::super::morse_key::MorseKey;
use super::super::{load_send, save_send};
use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::ui::{Button, Chip, ChipGroup, Variant};

/// 发报练习：按住按钮拍发（带侧音），短按为点、长按为划，松开后判定；估算 WPM 与节奏。
#[component]
pub(super) fn SendTrainer() -> impl IntoView {
  let stats = RwSignal::new(load_send());
  let streak = RwSignal::new(0usize);
  let drill = use_send(stats, streak, move || stats.with_untracked(save_send));
  let round = drill.round;

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>
        {move || t("morse.sending-practice")}
        <span class="ml-2 text-xs font-normal text-muted-foreground">{move || t("morse.hold-to-key-with")}</span>
      </h2>
      <div class="space-y-4 p-4">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="mr-1 text-xs text-muted-foreground">{move || t("morse.target-type")}</span>
          <ChipGroup
            value=Signal::derive(move || drill.kind.get().label().to_owned())
            on_change=drill.change_kind
            aria_label=Signal::derive(move || t("morse.target-type"))
          >
            {SendTarget::ALL
              .iter()
              .map(|&target_kind| {
                let label = view! { {move || crate::data::core_text_tracked(target_kind.label())} }.into_any();
                view! { <Chip value=target_kind.label().to_owned()>{label}</Chip> }
              })
              .collect_view()}
          </ChipGroup>
        </div>

        <div class=crate::kit::tile_class("flex flex-col items-center gap-2 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("morse.target")}</div>
          <div class="text-4xl tabular-nums tracking-widest">{move || round.with(|r| r.target().to_owned())}</div>
          <div data-testid="send-marks" class="font-mono text-2xl tracking-[0.3em] text-primary">
            {move || round.with(|r| {
              if r.marks().is_empty() { "…".to_owned() } else { morse_display(r.marks()) }
            })}
          </div>
          <div class="text-xs text-muted-foreground">{move || t("morse.short-press-0-2")}</div>
        </div>

        <div class="flex flex-col items-center gap-3">
          <MorseKey
            class="h-28 w-28"
            active=drill.pressing
            on_down=drill.on_down
            on_up=drill.on_up
          >
            <span class="relative text-sm">{move || t("morse.hold-to-send")}</span>
          </MorseKey>

          <div class="text-xs text-muted-foreground">
            {move || {
              let k = round.with(SendRound::keying);
              let wpm = k.wpm();
              let score = k.rhythm_score();
              match (wpm, score) {
                (Some(w), Some(sc)) => view! {
                  <span>
                    {move || t("morse.estimated")} <span class="tabular-nums text-foreground">{format!("{w:.0}")}</span> " WPM"
                    {move || t("morse.rhythm")} <span class="tabular-nums text-foreground">{format!("{sc:.0}")}</span> "/100"
                  </span>
                }.into_any(),
                (Some(w), None) => view! {
                  <span>
                    {move || t("morse.estimated")} <span class="tabular-nums text-foreground">{format!("{w:.0}")}</span> " WPM"
                  </span>
                }.into_any(),
                _ => view! { {move || t("morse.sending-estimates-your-speed")} }.into_any(),
              }
            }}
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2">
            <Button
              variant=Variant::Default
              class="h-10"
              disabled=drill.judge_disabled
              on_click=drill.judge
            >
              {move || t("morse.judgement")}
            </Button>
            <Button
              variant=Variant::Outline
              class="h-10"
              on_click=drill.clear
            >
              {move || t("morse.re-key")}
            </Button>
            <Button
              variant=Variant::Outline
              class="h-10"
              on_click=drill.next
            >
              {move || t("exam.next")}
            </Button>
          </div>

          <div class="min-h-5 text-sm" aria-live="polite">
            {move || round.with(|r| {
              r.feedback().map(|ok| {
                if ok {
                  view! {
                    <span class="inline-flex items-center gap-1.5 text-win-text animate-in fade-in duration-(--motion-normal)">
                      <Icon kind=IconKind::CheckCircle2 class="size-6 w-4" />
                      {move || t("learning.correct")}
                    </span>
                  }
                  .into_any()
                } else {
                  view! {
                    <span class="inline-flex items-center gap-1.5 text-hp-text animate-in fade-in duration-(--motion-normal)">
                      <Icon kind=IconKind::XCircle class="size-6 w-4" />
                      {move || t("morse.the-answer-is")} <span class="font-mono">{r.target().to_owned()}</span> "　"
                      <span class="font-mono">{morse_display(r.expected())}</span>
                    </span>
                  }
                  .into_any()
                }
              })
            })}
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
            <span>
              {move || t("common.correct-label")} <span class="tabular-nums text-foreground">{move || stats.get().correct}</span>
            </span>
            <span>
              {move || t("morse.wrong")} <span class="tabular-nums text-foreground">{move || stats.get().wrong}</span>
            </span>
            <span>
              {move || t("morse.accuracy")} <span class="tabular-nums text-foreground">{move || format!("{:.0}%", stats.with(send_accuracy))}</span>
            </span>
            <span>
              {move || t("morse.streak")} <span class="tabular-nums text-foreground">{move || streak.get()}</span>
            </span>
            <span>
              {move || t("morse.best-streak")} <span class="tabular-nums text-foreground">{move || stats.get().best_streak}</span>
            </span>
            <button
              type="button"
              on:click=move |_| drill.reset_stats.run(())
              class="px-2 py-0.5 transition duration-(--motion-normal) hover:bg-accent hover:text-foreground"
            >
              {move || t("morse.reset")}
            </button>
          </div>
        </div>
      </div>
    </section>
  }
}
