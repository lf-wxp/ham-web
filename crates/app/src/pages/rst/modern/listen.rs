//! 听信号判断 S 值：播放随机 S 档纯音，9 格 S 表选项判读，答后目标 / 错选同时标出。
//!
//! 状态机走共享 `kit_modern::ChoiceDrill`：答后计数 +1、选项禁用、焦点移到「下一题」；
//! 换下一题重抽目标并保留计数，焦点回到播放键。判定带是唯一 `role="status"` 播报源。

use ham_web_core::rst::SIGNAL_STRENGTH;
use leptos::html;
use leptos::prelude::*;

use super::super::{audio::SignalPlayer, draw_signal};
use super::{listen_meta_text, outcome_tone, outcome_verdict};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{
  ChoiceDrill, MIcon, ModernIcon, ModernJudgeFeedback, ModernJudgeNext, ModernJudgeScores,
};
use crate::ui::{Button, Size, TextValue, Variant};

#[component]
pub(super) fn RstListen() -> impl IntoView {
  let drill = ChoiceDrill::<usize, usize>::new(Some(draw_signal()));
  let question = drill.question;
  let outcome = drill.outcome;
  let correct = drill.correct;
  let wrong = drill.wrong;
  let next_ref = drill.next_ref;
  let audio_ref = NodeRef::<html::Button>::new();
  let player = SignalPlayer::new();
  let played = player.played;

  let play = Callback::new(move |()| {
    if let Some(target) = question.get_untracked() {
      player.listen(target);
    }
  });

  let judge = Callback::new(move |chosen: usize| {
    let Some(target) = question.get_untracked() else {
      return;
    };
    drill.answer(chosen, chosen == target);
  });

  let next = Callback::new(move |()| {
    player.reset();
    drill.advance(
      || Some(draw_signal()),
      move || {
        if let Some(btn) = audio_ref.get_untracked() {
          let _ = btn.focus();
        }
      },
    );
  });

  let status_text = move || match (outcome.get(), played.get()) {
    (None, false) => t("knowledge.rst-listen-status-idle"),
    (None, true) => t("morse.phonetic-status-played"),
    (Some(o), _) if o.ok => t("knowledge.rst-listen-status-correct"),
    (Some(_), _) => t("knowledge.rst-listen-status-wrong"),
  };

  let status_tone = move || {
    if outcome.get().is_none() && played.get() {
      "played"
    } else {
      "idle"
    }
  };

  let feedback_tone = Signal::derive(move || outcome_tone(outcome.get().map(|outcome| outcome.ok)));

  let verdict = Signal::derive(move || outcome_verdict(outcome.get().map(|outcome| outcome.ok)));

  let detail = Signal::derive(move || {
    let Some(target) = question.get() else {
      return String::new();
    };
    let (code, meaning) = SIGNAL_STRENGTH[target];
    let meaning = kt_tracked(meaning);
    match outcome.get() {
      None => t("knowledge.play-and-judge-the"),
      Some(o) if o.ok => tf("common.pair", &[code, &meaning]),
      Some(_) => tf("knowledge.rst-answer-detail", &[code, &meaning]),
    }
  });

  view! {
    <div class="md-rst-drill">
      <div class="md-rst-drill-head">
        <h3>{move || t("knowledge.listen-to-the-signal")}</h3>
        <span class="md-rst-drill-meta md-mono">{move || listen_meta_text()}</span>
      </div>
      <p class="md-rst-drill-hint">{move || t("knowledge.rst-listen-hint")}</p>

      <div class="md-rst-audio">
        <Button
          node_ref=audio_ref
          variant=Variant::Outline
          size=Size::Sm
          on_click=play
        >
          <ModernIcon kind=MIcon::Volume class="md-rst-audio-icon" />
          {move || t("knowledge.play-signal")}
        </Button>
        <span class="md-rst-audio-status" data-tone=status_tone>
          {move || status_text()}
        </span>
      </div>

      <div
        class="md-rst-skeys"
        role="group"
        aria-label=move || t("knowledge.rst-skeys-label")
      >
        {SIGNAL_STRENGTH
          .iter()
          .enumerate()
          .map(|(index, &(code, meaning))| {
            let level = index + 1;
            view! {
              <Button
                variant=Variant::Outline
                class="md-rst-skey"
                attr:data-live=move || {
                  let target = question.get().map_or(0, |ti| ti + 1);
                  if outcome.get().is_some() && level <= target {
                    "1"
                  } else {
                    "0"
                  }
                }
                attr:data-state=move || {
                  match outcome.get() {
                    None => "",
                    Some(_) if question.get().is_some_and(|ti| ti + 1 == level) => "right",
                    Some(o) if o.chosen + 1 == level => "wrong",
                    Some(_) => "muted",
                  }
                }
                disabled=Signal::derive(move || outcome.get().is_some())
                aria_label=Signal::derive(move || {
                  let meaning = kt_tracked(meaning);
                  match outcome.get() {
                    None => tf("knowledge.rst-skey-aria", &[code]),
                    Some(o) => {
                      let target = question.get().map_or(level, |ti| ti + 1);
                      if target == level {
                        if o.ok {
                          tf("knowledge.rst-picked-correct-detail", &[code, &meaning])
                        } else {
                          tf("knowledge.rst-answer-detail", &[code, &meaning])
                        }
                      } else if o.chosen + 1 == level {
                        tf("knowledge.rst-choice-detail", &[code, &meaning])
                      } else {
                        tf("common.pair", &[code, &meaning])
                      }
                    }
                  }
                })
                on_click=Callback::new(move |()| judge.run(index))
              >
                <span class="md-rst-skey-bar" aria-hidden="true"></span>
                <span class="md-rst-skey-label md-mono" aria-hidden="true">{code}</span>
              </Button>
            }
          })
          .collect_view()}
      </div>

      <ModernJudgeFeedback tone=feedback_tone verdict=verdict detail=detail>
        <ModernJudgeNext
          answered=Signal::derive(move || outcome.get().is_some())
          node_ref=next_ref
          on_click=next
        />
      </ModernJudgeFeedback>

      <ModernJudgeScores
        correct=Signal::derive(move || correct.get())
        wrong=Signal::derive(move || wrong.get())
        note=TextValue::i18n("knowledge.rst-listen-score-note")
      />
    </div>
  }
}
