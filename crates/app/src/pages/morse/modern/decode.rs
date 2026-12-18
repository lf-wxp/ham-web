//! 解码练习：听译 / 看码 / 选择三种模式，单字符 / 单词 / 呼号 / 整句四种类型，
//! 六种范围，双速度与自适应；播放 / 提交 / 看答案（不计入统计）/ 跳过 / 下一题，
//! 答对后 700 ms 自动换题，答错保留本题。设置写入 `morse-trainer`，统计写入 `morse-stats`。

use ham_web_core::morse::code_of;
use leptos::html;
use leptos::prelude::*;

use super::super::decode_drill::DecodeSession;
use super::super::{MODES, Mode, Scope, Target};
use super::MorseTape;
use super::decode_stats::MorseDecodeStats;
use super::store::use_store;
use super::studio::use_studio;
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon, ModernSwitchRow};
use crate::ui::{Button, ButtonKind, Chip, ChipGroup, Input, Knob, Size, TextValue, Variant};

#[component]
pub(super) fn MorseDecode(
  /// 当前是否选中「解码练习」信道（窗口快捷键只在选中时生效）。
  #[prop(into)]
  active: Signal<bool>,
) -> impl IntoView {
  let store = use_store();
  let studio = use_studio();
  let stats = store.decode;
  let input_ref = NodeRef::<html::Input>::new();
  let session = DecodeSession::new(
    stats,
    Callback::new(move |()| store.save_decode()),
    input_ref,
    move |question, timing, mode, wpm| {
      let note = tf(
        "morse.playback-text-note",
        &[&format!("{wpm:.0}"), &studio.tone().to_string()],
      );
      let ticket = studio.play(t("morse.decoding-practice"), &question.code, timing, note)?;
      if mode == Mode::Read {
        studio.highlight(
          ticket,
          &crate::morse_audio::morse_char_times(&question.code, timing),
        );
      }
      Some(ticket.seq)
    },
    move |seq| studio.stop_if_current(seq),
  );
  let DecodeSession {
    mode,
    scope,
    target,
    wpm,
    eff_wpm,
    adaptive,
    current,
    options,
    answer,
    feedback,
    chosen,
    revealed,
    ticket,
    ..
  } = session;
  let playing = move || studio.playing(ticket.get());
  session.use_keys(active);

  view! {
    <div class="md-morse-stage-head">
      <div>
        <h3>{move || t("morse.decoding-practice")}</h3>
        <p>{move || t("morse.decode-meta")}</p>
      </div>
      <div class="md-morse-stage-actions">
        <Button variant=Variant::Ghost size=Size::Sm on_click=Callback::new(move |_| session.reset_stats())>
          {move || t("morse.reset-stats")}
        </Button>
      </div>
    </div>

    <div class="md-morse-decode-config">
      <div class="md-morse-decode-opts">
        <div class="md-morse-opts">
          <span class="md-morse-opt-label">{move || t("log.mode")}</span>
          <ChipGroup
            value=Signal::derive(move || mode.get().label().to_owned())
            on_change=Callback::new(move |v: String| {
              if let Some(m) = MODES.iter().copied().find(|m| m.label() == v) {
                session.change_mode(m);
              }
            })
            aria_label=Signal::derive(move || t("log.mode"))
          >
            {MODES
              .iter()
              .map(|&m| {
                view! {
                  <Chip sm=true value=m.label().to_owned()>
                    {move || core_text_tracked(m.label())}
                  </Chip>
                }
              })
              .collect_view()}
          </ChipGroup>
        </div>

        <div class="md-morse-opts">
          <span class="md-morse-opt-label">{move || t("radio.type")}</span>
          <ChipGroup
            value=Signal::derive(move || target.get().label().to_owned())
            on_change=Callback::new(move |v: String| {
              if let Some(kind) = Target::ALL.iter().copied().find(|k| k.label() == v) {
                session.change_target(kind);
              }
            })
            disabled=Signal::derive(move || scope.get() == Scope::Weak)
            aria_label=Signal::derive(move || t("radio.type"))
          >
            {Target::ALL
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

        <div class="md-morse-opts">
          <span class="md-morse-opt-label">{move || t("morse.scope")}</span>
          <ChipGroup
            value=Signal::derive(move || scope.get().label().to_owned())
            on_change=Callback::new(move |v: String| {
              if let Some(s) = Scope::ALL.iter().copied().find(|s| s.label() == v) {
                session.change_scope(s);
              }
            })
            aria_label=Signal::derive(move || t("morse.scope"))
          >
            {Scope::ALL
              .iter()
              .map(|&s| {
                view! {
                  <Chip sm=true value=s.label().to_owned()>
                    {move || core_text_tracked(s.label())}
                  </Chip>
                }
              })
              .collect_view()}
          </ChipGroup>
        </div>
      </div>

      <div class="md-morse-decode-ranges">
        <Knob
          value=Signal::derive(move || wpm.get())
          on_change=Callback::new(move |v: f64| session.set_wpm(v))
          min=5.0
          max=40.0
          step=1.0
          label=TextValue::i18n("radio.speed")
          aria_label=TextValue::i18n("radio.speed")
          readout=Signal::derive(move || format!("{:.0}", wpm.get()))
          unit="WPM"
          aria_valuetext=Signal::derive(move || format!("{:.0} WPM", wpm.get()))
        />
        <Knob
          value=Signal::derive(move || eff_wpm.get())
          on_change=Callback::new(move |v: f64| session.set_eff_wpm(v))
          min=5.0
          max=40.0
          step=1.0
          label=TextValue::i18n("morse.effective-speed")
          aria_label=TextValue::i18n("morse.effective-speed")
          readout=Signal::derive(move || format!("{:.0}", eff_wpm.get()))
          unit="WPM"
          aria_valuetext=Signal::derive(move || format!("{:.0} WPM", eff_wpm.get()))
        />
        <ModernSwitchRow
          label=TextValue::i18n("morse.adaptive-speed")
          checked=Signal::derive(move || adaptive.get())
          on_change=Callback::new(move |on: bool| session.set_adaptive(on))
        />
      </div>
    </div>

    <div class="md-morse-decode-main">
      <div class="md-morse-decode-key">
        <Button
          variant=Variant::Outline
          class="md-morse-key md-morse-key--lg"
          attr:data-playing=move || playing().then_some("1")
          aria_label=Signal::derive(move || tf("morse.decode-play-aria", &[&format!("{:.0}", wpm.get())]))
          on_click=Callback::new(move |_| session.play_now())
        >
          <ModernIcon kind=MIcon::Play />
        </Button>
        <span class="md-morse-key-hint">
          {move || match mode.get() {
            Mode::Read => t("morse.decode-key-hint-read"),
            Mode::Choice => t("morse.tap-play-then-choose"),
            Mode::Listen => t("morse.tap-play-and-type"),
          }}
        </span>
      </div>

      <div class="md-morse-decode-input">
        <div class="md-morse-copy-head">
          <span class="md-label">{move || t("morse.your-answer")}</span>
          <span class="md-morse-note">
            {move || if mode.get() == Mode::Choice {
              t("morse.decode-hint-choice")
            } else {
              tf(
                "morse.decode-hint-fixed",
                &[&core_text_tracked(target.get().label()), target.get().max_len()],
              )
            }}
          </span>
        </div>

        {move || {
          if mode.get() == Mode::Choice {
            view! {
              <div
                class="md-morse-choice"
                role="group"
                aria-label=move || t("morse.decode-choice-group")
              >
                {options
                  .get()
                  .into_iter()
                  .map(|opt| {
                    let option = opt.clone();
                    let state_option = opt.clone();
                    let aria_option = opt.clone();
                    let show_tape = opt.chars().count() == 1;
                    let tape_code = if show_tape {
                      opt.chars().next().and_then(code_of).unwrap_or("").to_owned()
                    } else {
                      String::new()
                    };
                    let disabled = move || revealed.get() || feedback.get().is_some();
                    view! {
                      <button
                        type="button"
                        class="md-morse-choice-key"
                        data-state=move || {
                          if revealed.get() {
                            if current.with(|q| q.text == state_option) {
                              "right"
                            } else {
                              "muted"
                            }
                          } else if let Some(fb) = feedback.get() {
                            if option == fb.question.text {
                              "right"
                            } else if chosen.with(|c| c.as_deref() == Some(state_option.as_str())) {
                              "wrong"
                            } else {
                              "muted"
                            }
                          } else {
                            ""
                          }
                        }
                        disabled=disabled
                        aria-label=move || tf("morse.choose-char", &[&aria_option])
                        on:click=move |_| {
                          if revealed.get_untracked() || feedback.get_untracked().is_some() {
                            return;
                          }
                          session.submit(opt.clone());
                        }
                      >
                        <span class="md-mono">{option.clone()}</span>
                        {show_tape.then(|| view! {
                          <MorseTape code=Signal::stored(tape_code.clone()) inline=true />
                        })}
                      </button>
                    }
                  })
                  .collect_view()}
              </div>
            }
            .into_any()
          } else {
            view! {
              <form
                class="md-morse-input-row"
                on:submit=move |ev| {
                  ev.prevent_default();
                  session.submit(answer.get_untracked());
                }
              >
                <Input
                  node_ref=input_ref
                  value=answer
                  on_change=Callback::new(move |v: String| answer.set(v))
                  placeholder=Signal::derive(move || core_text_tracked(target.get().placeholder()))
                  maxlength=Signal::derive(move || target.get().max_len().to_owned())
                  aria_label=Signal::derive(move || t("morse.copy-input"))
                  autocomplete="off"
                  spellcheck="false"
                  class="md-morse-input md-mono"
                />
                <Button
                  kind=ButtonKind::Submit
                  variant=Variant::Default
                  disabled=Signal::derive(move || revealed.get() || answer.with(|s| s.trim().is_empty())
                    || feedback.with(|f| f.as_ref().is_some_and(|f| f.ok)))
                >
                  {move || t("learning.submit")}
                </Button>
                <Button
                  variant=Variant::Ghost
                  size=Size::Sm
                  on_click=Callback::new(move |_| session.reveal())
                >
                  {move || t("morse.show-answer")}
                </Button>
              </form>
            }
            .into_any()
          }
        }}

        <div class="md-morse-input-row">
          <Button
            variant=Variant::Ghost
            size=Size::Sm
            on_click=Callback::new(move |_| session.next())
          >
            {move || t("exam.skip")}
          </Button>
          <Button
            variant=Variant::Ghost
            size=Size::Sm
            on_click=Callback::new(move |_| session.next())
          >
            {move || t("exam.next")}
          </Button>
        </div>

        <div
          class="md-morse-verdict"
          data-tone=move || {
            if revealed.get() {
              "blue"
            } else {
              match feedback.get() {
                None => "idle",
                Some(fb) if fb.ok => "right",
                Some(_) => "wrong",
              }
            }
          }
          role="status"
          aria-live="polite"
        >
          {move || {
            if revealed.get() {
              let q = current.get();
              tf("morse.decode-reveal", &[&q.text, &q.code])
            } else if let Some(fb) = feedback.get() {
              if fb.ok {
                tf(
                  "morse.decode-verdict-right",
                  &[&fb.question.text, &fb.question.code],
                )
              } else {
                let guess = chosen.get().unwrap_or_default();
                if mode.get() == Mode::Choice {
                  tf(
                    "morse.decode-choice-wrong",
                    &[&fb.question.text, &fb.question.code, &guess],
                  )
                } else {
                  tf(
                    "morse.decode-verdict-wrong",
                    &[&fb.question.text, &fb.question.code, &guess],
                  )
                }
              }
            } else if mode.get() == Mode::Choice {
              t("morse.decode-idle-choice")
            } else {
              t("morse.decode-idle")
            }
          }}
        </div>

        {move || {
          (mode.get() == Mode::Read).then(|| {
            view! {
              <div class="md-morse-read-preview">
                <span class="md-label">{move || t("morse.read-preview")}</span>
                <span class="sr-only">{move || current.with(|q| q.code.clone())}</span>
                <MorseTape
                  code=Signal::derive(move || current.get().code)
                  active_char=Signal::derive(move || if playing() { studio.position.get() } else { None })
                  lg=true
                />
                <span class="md-morse-note">{move || t("morse.read-preview-note")}</span>
              </div>
            }
          })
        }}
      </div>
    </div>

    <MorseDecodeStats stats=stats />
  }
}
