use std::time::Duration;

use leptos::html;
use leptos::prelude::*;

use crate::icons::{Icon, IconKind};
use crate::morse_audio::{morse_char_times, play_morse_timed_with};
use crate::morse_settings::use_morse_settings;
use crate::ui::{Button, ButtonKind, Chip, ChipGroup, ChipToggle, Input, Slider, Variant};

use super::super::decode_drill::DecodeSession;
use super::super::morse_key::MorseKey;
use super::super::{MODES, Mode, Scope, Target, load_stats, morse_display, save_stats};
use super::stats_panel::MorseStatsPanel;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MorseTrainer(active: Signal<bool>) -> impl IntoView {
  let settings = use_morse_settings();
  let stats = RwSignal::new(load_stats());
  let input_ref = NodeRef::<html::Input>::new();
  let playing = RwSignal::new(false);
  let read_highlight = RwSignal::new(None::<usize>);
  // 播放代数用于失效旧的逐字符高亮 / 播放态定时器：连续点击或换题时旧回调不再生效。
  let play_gen = RwSignal::new(0u32);
  let session = DecodeSession::new(
    stats,
    Callback::new(move |()| stats.with_untracked(save_stats)),
    input_ref,
    move |question, timing, mode, _wpm| {
      let seq = play_gen.get_untracked().wrapping_add(1).max(1);
      play_gen.set(seq);
      let dur = play_morse_timed_with(
        &question.code,
        timing,
        settings.tone_hz(),
        settings.volume(),
      );
      if dur <= 0.0 {
        let _ = playing.try_set(false);
        let _ = read_highlight.try_set(None);
        return None;
      }
      // 看码模式逐字符高亮（听译 / 选择模式不显示代码，不排定时器）。
      if mode == Mode::Read {
        let chars = morse_char_times(&question.code, timing);
        // 定时器回来时组件可能已经卸载：信号随 Owner 释放，一律用 `try_*`。
        for (i, &(start, _)) in chars.iter().enumerate() {
          set_timeout(
            move || {
              if play_gen.try_get_untracked() == Some(seq) {
                let _ = read_highlight.try_set(Some(i));
              }
            },
            Duration::from_secs_f64(start),
          );
        }
        let total = chars.last().map_or(0.12, |(_, e)| *e);
        set_timeout(
          move || {
            if play_gen.try_get_untracked() == Some(seq) {
              let _ = read_highlight.try_set(None);
            }
          },
          Duration::from_secs_f64(total.max(0.12)),
        );
      }
      playing.set(true);
      set_timeout(
        move || {
          if play_gen.try_get_untracked() == Some(seq) {
            let _ = playing.try_set(false);
          }
        },
        Duration::from_secs_f64(dur.max(0.12)),
      );
      Some(seq)
    },
    move |seq| {
      if play_gen.with_untracked(|g| *g == seq) {
        play_gen.set(seq.wrapping_add(1).max(1));
        let _ = playing.try_set(false);
        let _ = read_highlight.try_set(None);
      }
    },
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
    revealed,
    ..
  } = session;
  session.use_keys(active);
  let on_reset = Callback::new(move |()| session.reset_stats());

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>
        {move || t("morse.decoding-practice")}
        <span class="ml-2 text-xs font-normal text-muted-foreground">{move || t("morse.space-to-replay-next")}</span>
      </h2>

      <div class="space-y-4 p-4">
        // 控制区。组内都是「标签 + 不换行的控件」，因此每组都要能收缩（`min-w-0` 而不是
        // `shrink-0`）：否则手机宽度下组自己撑出容器，整页横向滚动（西语的「范围 / 有效速度」
        // 最长）。能收缩之后，组里的 `ChipGroup` 会折行、滑块会变短。
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div class="flex min-w-0 items-center gap-1.5">
            <span class="whitespace-nowrap text-xs text-muted-foreground">{move || t("log.mode")}</span>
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
                  let label = view! { {move || kt_tracked(m.label())} }.into_any();
                  view! { <Chip value=m.label().to_owned()>{label}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          </div>

          <div class="flex min-w-0 items-center gap-1.5">
            <span class="whitespace-nowrap text-xs text-muted-foreground">{move || t("radio.type")}</span>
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
                  let label = view! { {move || kt_tracked(kind.label())} }.into_any();
                  view! { <Chip value=kind.label().to_owned()>{label}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          </div>

          <div class="flex min-w-0 items-center gap-1.5">
            <span class="whitespace-nowrap text-xs text-muted-foreground">{move || t("morse.scope")}</span>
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
                  let label = view! { {move || kt_tracked(s.label())} }.into_any();
                  view! { <Chip value=s.label().to_owned()>{label}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          </div>

          <div class="flex min-w-0 items-center gap-2">
            <span class="whitespace-nowrap text-xs text-muted-foreground">{move || t("radio.speed")}</span>
            <Slider
              value=wpm
              on_change=Callback::new(move |v: f64| session.set_wpm(v))
              min=5.0
              max=40.0
              step=1.0
              class="w-32"
              aria_label=Signal::derive(move || t("morse.sending-speed-wpm"))
              aria_valuetext=Signal::derive(move || format!("{} WPM", wpm.get().round()))
            />
            <span class="text-xs tabular-nums text-muted-foreground">{move || wpm.get().round()} " WPM"</span>
          </div>

          <div class="flex min-w-0 items-center gap-2">
            <span class="whitespace-nowrap text-xs text-muted-foreground">{move || t("morse.effective-speed")}</span>
            <Slider
              value=eff_wpm
              on_change=Callback::new(move |v: f64| session.set_eff_wpm(v))
              min=5.0
              max=40.0
              step=1.0
              class="w-32"
              aria_label=Signal::derive(move || t("morse.effective-speed-wpm-farnsworth"))
              aria_valuetext=Signal::derive(move || format!("{} WPM", eff_wpm.get().round()))
            />
            <span class="text-xs tabular-nums text-muted-foreground">{move || eff_wpm.get().round()} " WPM"</span>
          </div>

          <ChipToggle
            active=Signal::derive(move || adaptive.get())
            on_change=Callback::new(move |_| {
              session.set_adaptive(!adaptive.get_untracked());
            })
            title=Signal::derive(move || t("morse.speed-up-on-correct"))
          >
            {view! { {move || t("morse.adaptive-speed")} }.into_any()}
          </ChipToggle>
        </div>

        // 题目区
        <div class=crate::kit::tile_class("flex flex-col items-center gap-3 px-4 py-8")>
          {move || {
            let question = current.get();
            if mode.get() == Mode::Read {
              // 词间隔 `/` 画成空白间隔，不占字符下标（与 morse_char_times 的计数一致）。
              let mut index = 0usize;
              let tokens: Vec<(Option<usize>, String)> = question
                .code
                .split_whitespace()
                .map(|tok| {
                  if tok == "/" {
                    (None, String::new())
                  } else {
                    let current = index;
                    index += 1;
                    (Some(current), morse_display(tok))
                  }
                })
                .collect();
              let compact = target.get() == Target::Sentence;
              view! {
                <div
                  class=if compact {
                    "flex max-w-2xl flex-wrap items-center justify-center gap-x-2 gap-y-1.5 font-mono text-lg leading-relaxed tracking-[0.15em]"
                  } else {
                    "flex flex-wrap items-center justify-center gap-x-1.5 font-mono text-3xl tracking-[0.3em]"
                  }
                >
                  {tokens
                    .into_iter()
                    .map(|(i, tok)| {
                      if let Some(i) = i {
                        view! {
                          <span class=if read_highlight.get() == Some(i) { "text-win-text" } else { "text-primary" }>
                            {tok}
                          </span>
                        }
                        .into_any()
                      } else {
                        view! { <span class="inline-block w-3" aria-hidden="true"></span> }.into_any()
                      }
                    })
                    .collect_view()}
                </div>
                <button
                  type="button"
                  on:click=move |_| session.play_now()
                  class="inline-flex items-center gap-1.5 whitespace-nowrap border bg-card px-3 py-1 text-xs transition duration-(--motion-normal) ease-out hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                >
                  <Icon kind=IconKind::Volume2 class="size-6 w-3.5" />
                  {move || t("exam.preview")}
                </button>
              }
              .into_any()
            } else {
              let hint = if mode.get() == Mode::Choice {
                t("morse.tap-play-then-choose")
              } else {
                t("morse.tap-play-and-type")
              };
              view! {
                <MorseKey
                  class="size-20"
                  active=playing
                  aria_label=Signal::derive(move || t("morse.play"))
                  on_click=Callback::new(move |()| session.play_now())
                >
                  <span class="relative">
                    {move || {
                      if playing.get() {
                        view! { <Icon kind=IconKind::AudioLines class="size-12" /> }.into_any()
                      } else {
                        view! { <Icon kind=IconKind::Play class="size-12" /> }.into_any()
                      }
                    }}
                  </span>
                </MorseKey>
                <div class="text-xs text-muted-foreground">{hint}</div>
              }
              .into_any()
            }
          }}
        </div>

        // 输入 / 选项与反馈
        <div class="flex flex-col items-center gap-3">
          {move || {
            if mode.get() == Mode::Choice {
              view! {
                <div class="grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
                  {options
                    .get()
                    .iter()
                    .map(|opt| {
                      let text = opt.clone();
                      view! {
                        <button
                          type="button"
                          disabled=move || revealed.get() || feedback.get().is_some()
                          on:click=move |_| session.submit(text.clone())
                          class=crate::kit::card_class_with("inline-flex min-h-10 items-center justify-center px-3 py-2 font-mono text-sm uppercase tracking-wide transition duration-(--motion-normal) ease-out hover:border-primary/40 hover:bg-accent hover:text-accent-foreground disabled:cursor-default disabled:opacity-55")
                        >
                          {text.clone()}
                        </button>
                      }
                    })
                    .collect_view()}
                </div>
                <div class="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant=Variant::Outline
                    class="h-10"
                    on_click=Callback::new(move |_| session.next())
                  >{move || t("exam.skip")}</Button>
                  <Button
                    variant=Variant::Outline
                    class="h-10"
                    on_click=Callback::new(move |_| session.next())
                  >{move || t("exam.next")}</Button>
                </div>
              }
              .into_any()
            } else {
              // 宽度随目标文案类型变化，而 `Input` 的 `class` 是静态串 —— 在外层闭包里先算出来
              // （闭包会随 `target` 变化重建，取到新宽度）。
              let width = if target.get() == Target::Sentence { "w-64 sm:w-80" } else { "w-32" };
              let answer_class = format!("h-10 {width} px-3 text-center text-lg uppercase");
              view! {
                <form
                  class="flex flex-wrap items-center justify-center gap-2"
                  on:submit=move |e| {
                    e.prevent_default();
                    session.submit(answer.get_untracked());
                  }
                >
                  <Input
                    node_ref=input_ref
                    value=answer
                    on_change=Callback::new(move |v: String| answer.set(v))
                    placeholder=Signal::derive(move || kt_tracked(target.get().placeholder()))
                    maxlength=Signal::derive(move || target.get().max_len().to_string())
                    aria_label=Signal::derive(move || t("morse.copy-input"))
                    autocomplete="off"
                    class=answer_class
                  />
                  <Button
                    kind=ButtonKind::Submit
                    class="h-10"
                    disabled=Signal::derive(move || revealed.get() || answer.with(|s| s.trim().is_empty()) || feedback.with(|f| f.as_ref().is_some_and(|f| f.ok)))
                  >
                    {move || t("learning.submit")}
                  </Button>
                  <Button
                    variant=Variant::Outline
                    class="h-10"
                    on_click=Callback::new(move |_| session.reveal())
                  >{move || t("exam.notice")}</Button>
                  <Button
                    variant=Variant::Outline
                    class="h-10"
                    on_click=Callback::new(move |_| session.next())
                  >{move || t("exam.skip")}</Button>
                  <Button
                    variant=Variant::Outline
                    class="h-10"
                    on_click=Callback::new(move |_| session.next())
                  >{move || t("exam.next")}</Button>
                </form>
              }
              .into_any()
            }
          }}

          <div class="min-h-5 text-sm" aria-live="polite">
            {move || {
              if revealed.get() {
                let q = current.get();
                return view! {
                  <span class="inline-flex items-center gap-1.5 text-primary animate-in fade-in duration-(--motion-normal)">
                    {move || t("morse.the-answer-is")} <span class="font-mono">{q.text}</span> "　"
                    <span class="font-mono">{morse_display(&q.code)}</span>
                  </span>
                }
                .into_any();
              }
              feedback
                .get()
                .map(|fb| {
                  if fb.ok {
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
                        {move || t("morse.the-answer-is")} <span class="font-mono">{fb.question.text}</span> "　"
                        <span class="font-mono">{morse_display(&fb.question.code)}</span>
                      </span>
                    }
                    .into_any()
                  }
                })
                .into_any()
            }}
          </div>

          <MorseStatsPanel stats=stats on_reset=on_reset />
        </div>
      </div>
    </section>
  }
}
