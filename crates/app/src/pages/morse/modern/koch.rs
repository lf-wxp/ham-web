//! Koch 法抄收：级别 ± / 重置、双速度、已学字符、76px 圆电键、抄收提交与逐字符判定、
//! 本级进度（含 90% 通过线）与字符错误率。进度写入 `morse-koch`。

use ham_web_core::koch::{GroupResult, KochProgress, MIN_CHARS, PASS_RATE, farnsworth, max_level};
use ham_web_core::morse_trainer::encode_text;
use leptos::html;
use leptos::prelude::*;

use super::store::use_store;
use super::studio::use_studio;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::{
  BarMeter, BarSize, Button, ButtonKind, Input, Knob, ProgressTone, Size, TextValue, Tooltip,
  Variant,
};
use crate::util::random;

/// 每轮的组数与每组字符数。
const GROUPS: usize = 2;
const GROUP_LEN: usize = 5;

#[component]
pub(super) fn MorseKoch() -> impl IntoView {
  let store = use_store();
  let studio = use_studio();
  let progress = store.koch;
  let new_round = move || progress.with_untracked(|p| p.generate(GROUPS, GROUP_LEN, &mut random));
  let text = RwSignal::new(new_round());
  let answer = RwSignal::new(String::new());
  let result = RwSignal::new(None::<GroupResult>);
  let input_ref = NodeRef::<html::Input>::new();
  let my_seq = RwSignal::new(0u32);

  let playing = move || studio.playing(my_seq.get());

  let play = move || {
    let (c, e) = progress.with_untracked(|p| (p.char_wpm, p.effective_wpm));
    let body = encode_text(&text.get_untracked());
    let timing = farnsworth(f64::from(c), f64::from(e));
    let note = tf(
      "morse.playback-text-note",
      &[&c.to_string(), &studio.tone().to_string()],
    );
    if let Some(ticket) = studio.play(t("morse.channel-koch-full"), &body, timing, note) {
      my_seq.set(ticket.seq);
    }
    if let Some(el) = input_ref.get_untracked() {
      let _ = el.focus();
    }
  };

  let next_round = move || {
    text.set(new_round());
    answer.set(String::new());
    result.set(None);
    play();
  };

  let submit = move || {
    if result.with_untracked(Option::is_some) || answer.with_untracked(|a| a.trim().is_empty()) {
      return;
    }
    let typed = answer.get_untracked();
    let expected = text.get_untracked();
    let mut r = None;
    progress.update(|p| r = Some(p.record(&expected, &typed)));
    store.save_koch();
    result.set(r);
  };

  let set_level = move |delta: isize| {
    studio.stop_if_current(my_seq.get_untracked());
    progress.update(|p| p.set_level(p.level.saturating_add_signed(delta)));
    store.save_koch();
    text.set(new_round());
    answer.set(String::new());
    result.set(None);
  };

  let reset_progress = move || {
    studio.stop_if_current(my_seq.get_untracked());
    progress.set(KochProgress::default());
    store.save_koch();
    text.set(new_round());
    answer.set(String::new());
    result.set(None);
  };

  let level = move || progress.with(|p| p.level);

  view! {
    <div class="md-morse-stage-head">
      <div>
        <h3>{move || t("morse.koch-title")}</h3>
        <p>
          {move || {
            tf(
              "morse.koch-meta",
              &[&level().to_string(), &max_level().to_string()],
            )
          }}
        </p>
      </div>
      <div class="md-morse-stage-actions">
        <Button
          variant=Variant::Outline
          size=Size::Sm
          title=Signal::derive(move || t("morse.remove-one-character"))
          aria_label=Signal::derive(move || t("morse.remove-one-character"))
          on_click=Callback::new(move |_| set_level(-1))
        >
          {move || t("morse.character-minus")}
        </Button>
        <Button
          variant=Variant::Outline
          size=Size::Sm
          title=Signal::derive(move || t("morse.skip-this-level-and"))
          aria_label=Signal::derive(move || t("morse.skip-this-level-and"))
          on_click=Callback::new(move |_| set_level(1))
        >
          {move || t("morse.character")}
        </Button>
        <Button
          variant=Variant::Ghost
          size=Size::Sm
          title=Signal::derive(move || t("morse.reset-progress"))
          on_click=Callback::new(move |_| reset_progress())
        >
          {move || t("morse.reset")}
        </Button>
      </div>
    </div>

    <div class="md-morse-config">
      <div class="md-morse-config-ranges">
        <Knob
          value=Signal::derive(move || f64::from(progress.with(|p| p.char_wpm)))
          on_change=Callback::new(move |v: f64| {
            progress.update(|p| {
              p.char_wpm = v.round() as u32;
              p.normalize_speeds();
            });
            store.save_koch();
          })
          min=12.0
          max=35.0
          step=1.0
          label=TextValue::i18n("morse.character-speed")
          aria_label=TextValue::i18n("morse.character-speed")
          readout=Signal::derive(move || progress.with(|p| p.char_wpm).to_string())
          unit="WPM"
          aria_valuetext=Signal::derive(move || format!("{} WPM", progress.with(|p| p.char_wpm)))
        />
        <Knob
          value=Signal::derive(move || f64::from(progress.with(|p| p.effective_wpm)))
          on_change=Callback::new(move |v: f64| {
            progress.update(|p| {
              p.effective_wpm = v.round() as u32;
              p.normalize_speeds();
            });
            store.save_koch();
          })
          min=5.0
          max=35.0
          step=1.0
          label=TextValue::i18n("morse.effective-speed")
          aria_label=TextValue::i18n("morse.effective-speed")
          readout=Signal::derive(move || progress.with(|p| p.effective_wpm).to_string())
          unit="WPM"
          aria_valuetext=Signal::derive(move || format!("{} WPM", progress.with(|p| p.effective_wpm)))
        />
      </div>
      <div class="md-morse-learned">
        <span class="md-label">{move || t("morse.learned-characters")}</span>
        <span class="md-morse-learned-row">
          {move || {
            progress.with(|p| {
              let newest = p.newest();
              p.chars()
                .into_iter()
                .map(|c| {
                  let err = p.chars.get(&c).and_then(|t| t.error_rate());
                  let state = if Some(c) == newest {
                    "new"
                  } else if err.is_some_and(|e| e > 0.2) {
                    "warn"
                  } else {
                    "quiet"
                  };
                  let tip = err.map_or_else(
                    || t("morse.not-practised-yet"),
                    |e| tf("common.error-rate", &[&format!("{:.0}", e * 100.0)]),
                  );
                  view! {
                    <Tooltip label=tip>
                      <span class="md-morse-char" data-state=state>{c.to_string()}</span>
                    </Tooltip>
                  }
                })
                .collect_view()
            })
          }}
        </span>
      </div>
    </div>

    <div class="md-morse-play">
      <div class="md-morse-key-wrap">
        <Button
          variant=Variant::Outline
          class="md-morse-key"
          attr:data-playing=move || playing().then_some("1")
          aria_label=Signal::derive(move || t("morse.play"))
          on_click=Callback::new(move |_| play())
        >
          <ModernIcon kind=MIcon::Play />
        </Button>
        <span class="md-morse-key-hint">
          {move || tf("morse.koch-key-hint", &[&progress.with(|p| p.char_wpm).to_string()])}
        </span>
      </div>
      <div class="md-morse-copy">
        <div class="md-morse-copy-head">
          <span class="md-label">{move || t("morse.koch-copied-label")}</span>
          <span class="md-morse-note">{move || t("morse.koch-copy-note")}</span>
        </div>
        <form
          class="md-morse-input-row"
          on:submit=move |ev| {
            ev.prevent_default();
            if result.with_untracked(Option::is_some) {
              next_round();
            } else {
              submit();
            }
          }
        >
          <Input
            node_ref=input_ref
            value=answer
            on_change=Callback::new(move |v: String| answer.set(v))
            placeholder=Signal::derive(move || t("morse.koch-placeholder"))
            aria_label=Signal::derive(move || t("morse.koch-copied-label"))
            autocomplete="off"
            spellcheck="false"
            maxlength=Signal::derive(|| "24".to_owned())
            class="md-morse-input md-mono"
          />
          <Button kind=ButtonKind::Submit variant=Variant::Default size=Size::Default>
            {move || if result.get().is_some() { t("morse.next-round") } else { t("learning.submit") }}
          </Button>
        </form>
        <div
          class="md-morse-verdict"
          data-tone=move || match result.get() {
            None => "idle",
            Some(r) => {
              let total = r.marks.len();
              if total > 0 && r.correct() as f64 >= PASS_RATE * total as f64 {
                "right"
              } else {
                "wrong"
              }
            }
          }
          role="status"
          aria-live="polite"
        >
          {move || match result.get() {
            None => t("morse.koch-verdict-idle"),
            Some(r) => {
              let total = r.marks.len();
              let correct = r.correct();
              let ok = total > 0 && correct as f64 >= PASS_RATE * total as f64;
              if ok {
                tf(
                  "morse.koch-verdict-right",
                  &[&correct.to_string(), &total.to_string()],
                )
              } else {
                tf(
                  "morse.koch-verdict-wrong",
                  &[&correct.to_string(), &total.to_string()],
                )
              }
            }
          }}
        </div>
        {move || {
          result.get().map(|r| {
            let total = r.marks.len();
            let correct = r.correct();
            let rate = if total == 0 {
              0.0
            } else {
              correct as f64 / total as f64 * 100.0
            };
            let newest = progress.with(|p| p.newest().map(String::from).unwrap_or_default());
            let leveled_up = r.leveled_up;
            view! {
              <div class="md-morse-result">
                <span class="md-label">{move || t("morse.group-result")}</span>
                <span class="sr-only">
                  {r.marks.iter().enumerate().map(|(i, &(ch, ok))| {
                    let verdict = if ok { t("exam.correct-label") } else { t("exam.wrong-label") };
                    tf("morse.koch-mark", &[&(i + 1).to_string(), &ch.to_string(), &verdict])
                  }).collect::<Vec<_>>().join(" ")}
                </span>
                {r.marks
                  .chunks(GROUP_LEN)
                  .map(|group| {
                    view! {
                      <span class="md-morse-mark-groups" aria-hidden="true">
                        <span>
                          {group
                            .iter()
                            .map(|&(c, ok)| {
                              view! { <b data-ok=if ok { "1" } else { "0" }>{c.to_string()}</b> }
                            })
                            .collect_view()}
                        </span>
                      </span>
                    }
                  })
                  .collect_view()}
                <span class="md-morse-result-score">
                  {tf(
                    "morse.koch-result-score",
                    &[&correct.to_string(), &total.to_string(), &format!("{rate:.0}")],
                  )}
                </span>
                {move || {
                  let newest = newest.clone();
                  (leveled_up && !newest.is_empty()).then(|| {
                    view! {
                      <span class="md-morse-levelup">
                        {tf("morse.level-up", &[&newest])}
                      </span>
                    }
                  })
                }}
              </div>
            }
          })
        }}
      </div>
    </div>

    <div class="md-morse-meter">
      {move || {
        progress.with(|p| {
          let tally = p.level_tally;
          let rate = p.level_rate().unwrap_or(0.0) * 100.0;
          let pct = (f64::from(tally.sent) / f64::from(MIN_CHARS) * 100.0).min(100.0);
          let pass_tone = if rate >= PASS_RATE * 100.0 {
            ProgressTone::Green
          } else {
            ProgressTone::Accent
          };
          let pass_mark = (PASS_RATE * 100.0).round() as i32;
          view! {
            <div class="md-morse-meter-head">
              <span>
                {tf(
                  "morse.koch-meter",
                  &[
                    &tally.sent.to_string(),
                    &MIN_CHARS.to_string(),
                    &format!("{rate:.0}"),
                  ],
                )}
              </span>
              <span>{tf("morse.pass-line", &[&pass_mark.to_string()])}</span>
            </div>
            <div class="md-morse-bar">
              <BarMeter value=pct tone=pass_tone size=BarSize::Sm />
              <b style=format!("left:{}%", PASS_RATE * 100.0) aria-hidden="true"></b>
            </div>
          }
        })
      }}
    </div>

    <div class="md-morse-errors">
      {move || {
        progress.with(|p| {
          let mut rows: Vec<(char, f64, u32)> = p
            .chars
            .iter()
            .filter_map(|(&c, t)| Some((c, t.error_rate()?, t.sent)))
            .collect();
          rows.sort_by(|a, b| b.1.total_cmp(&a.1));
          let chips = if rows.is_empty() {
            view! { <span class="md-morse-note">{move || t("morse.no-error-data")}</span> }.into_any()
          } else {
            view! {
              <div class="md-morse-error-grid">
                {rows
                  .into_iter()
                  .map(|(c, err, sent)| {
                    let tip = tf("common.total", &[&sent.to_string()]);
                    let tone = if err > 0.2 { "warn" } else { "" };
                    view! {
                      <Tooltip label=tip>
                        <span class="md-morse-error" data-tone=tone>
                          <b class="md-mono">{c.to_string()}</b>
                          <span class="md-mono">{format!("{:.0}%", err * 100.0)}</span>
                        </span>
                      </Tooltip>
                    }
                  })
                  .collect_view()}
              </div>
            }
            .into_any()
          };
          view! {
            <span class="md-label">{move || t("morse.error-rate-label")}</span>
            {chips}
          }
        })
      }}
    </div>
  }
}
