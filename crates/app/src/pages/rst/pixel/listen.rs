use ham_web_core::rst::SIGNAL_STRENGTH;
use leptos::prelude::*;

use super::super::{audio::SignalPlayer, draw_signal};
use crate::components::quiz_option::QuizOption;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::icons::{Icon, IconKind};
use crate::ui::{Button, Variant};

/// RST 听力训练：播放随机强度的纯音，判断其 S 值（1–9）。
#[component]
pub(super) fn RstListen() -> impl IntoView {
  let player = SignalPlayer::new();
  let target = RwSignal::new(draw_signal());
  let feedback = RwSignal::new(None::<bool>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);

  let new_round = move || {
    player.reset();
    target.set(draw_signal());
    feedback.set(None);
  };

  let play = move || player.listen(target.get_untracked());

  let judge = move |i: usize| {
    if feedback.get_untracked().is_some() {
      return;
    }
    let ok = i == target.get_untracked();
    if ok {
      correct.update(|v| *v += 1);
    } else {
      wrong.update(|v| *v += 1);
    }
    feedback.set(Some(ok));
  };

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>
        {move || t("knowledge.listen-to-the-signal")}
        <span class="ml-2 text-xs font-normal text-muted-foreground">{move || t("knowledge.play-and-judge-the")}</span>
      </h2>
      <div class="space-y-4 p-4">
        <div class=crate::kit::tile_class("flex flex-col items-center gap-2 px-4 py-6")>
          <div class="text-xs text-muted-foreground">{move || t("knowledge.tap-to-play-a")}</div>
          <Button on_click=Callback::new(move |_| play())>
            <Icon kind=IconKind::Volume2 class="size-6" />
            {move || t("knowledge.play-signal")}
          </Button>
        </div>
        <div class="grid grid-cols-3 gap-2 sm:grid-cols-9">
          {SIGNAL_STRENGTH
            .iter()
            .enumerate()
            .map(|(i, &(k, _))| {
              view! {
                <QuizOption
                  class="px-2 py-2 font-mono"
                  disabled=Signal::derive(move || feedback.get().is_some())
                  on_click=Callback::new(move |_| judge(i))
                >
                  {move || kt_tracked(k)}
                </QuizOption>
              }
            })
            .collect_view()}
        </div>
        <div class="flex flex-col items-center gap-3">
          <div class="min-h-5 text-sm">
            {move || {
              feedback.get().map(|ok| {
                let (k, v) = SIGNAL_STRENGTH[target.get()];
                if ok {
                  view! {
                    <span class="text-win-text">{move || t("learning.correct")}</span>
                  }
                  .into_any()
                } else {
                  view! {
                    <span class="text-hp-text">
                      {move || tf("common.correct-answer", &[k, &kt_tracked(v)])}
                    </span>
                  }
                  .into_any()
                }
              })
            }}
          </div>
          <Button variant=Variant::Outline on_click=Callback::new(move |_| new_round())>
            {move || t("exam.next")}
          </Button>
          <div class="text-xs text-muted-foreground">
            {move || t("common.correct-label")} <span class="tabular-nums text-foreground">{move || correct.get()}</span>
            {move || t("common.wrong-label")} <span class="tabular-nums text-foreground">{move || wrong.get()}</span>
          </div>
        </div>
      </div>
    </section>
  }
}
