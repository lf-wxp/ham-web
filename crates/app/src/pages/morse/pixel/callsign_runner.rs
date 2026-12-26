use ham_web_core::cw_runner::{MAX_WPM, MIN_WPM, RunnerStats, SESSION_QSOS};
use ham_web_core::koch::farnsworth;
use leptos::prelude::*;

use crate::icons::{Icon, IconKind};
use crate::morse_audio::{play_morse_timed_with, play_pileup, playing_signal, stop_morse};
use crate::morse_settings::use_morse_settings;
use crate::ui::{
  Button, ButtonKind, Checkbox, ControlSize, Field, Input, Slider, Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow, Tooltip, card_title_class,
};
use crate::util::unique_id;

use super::super::callsign_session::{Runner, focus};
use super::super::pill_class;
use super::super::{load_runner, percent, save_runner};
use super::pill_button::PillButton;
use crate::i18n::{t, tf, tp};

/// 竞赛模拟抄收：对方发 `呼号 5NN 序号`，抄下呼号与序号后提交，每轮 10 个通联计分。
#[component]
pub(super) fn CallsignRunner() -> impl IntoView {
  let settings = use_morse_settings();
  let stats = RwSignal::new(load_runner());
  // 像素风没有播放台票据。每次起播都会写 true，须同步计数才能在播放函数返回时
  // 认领本次序号；自然播完写 false 不换号，仍允许记录后自动播放下一题。
  let audio_seq = RwSignal::new(0u32);
  let audio = playing_signal();
  ImmediateEffect::new_scoped(move || {
    if audio.get() {
      audio_seq.update(|seq| *seq = seq.wrapping_add(1).max(1));
    }
  });
  let runner = Runner::new(
    stats,
    audio_seq,
    move |decoy, target, wpm| {
      let timing = farnsworth(f64::from(wpm), f64::from(wpm));
      let dur = match decoy {
        Some(d) => play_pileup(d, target, timing, settings.tone_hz(), settings.volume()),
        None => play_morse_timed_with(target, timing, settings.tone_hz(), settings.volume()),
      };
      (dur > 0.0).then(|| audio_seq.get_untracked())
    },
    |_| stop_morse(),
  );
  let Runner {
    session,
    call,
    serial,
    wpm_delta,
    revealed,
    call_ref,
    serial_ref,
    ticket,
    ..
  } = runner;
  let playing =
    Signal::derive(move || ticket.get() == Some(audio_seq.get()) && playing_signal().get());

  let toggle = move |label: &'static str,
                     get: fn(&RunnerStats) -> bool,
                     set: fn(&mut RunnerStats, bool)| {
    view! {
      <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
        <Checkbox
          checked=Signal::derive(move || stats.with(get))
          on_change=Callback::new(move |on: bool| {
            stats.update(|s| set(s, on));
            save_runner(&stats.get_untracked());
          })
        />
        {move || crate::data::core_text_tracked(label)}
      </label>
    }
  };

  let last = move || session.with(|s| s.as_ref().and_then(|s| s.log().last().cloned()));
  let in_progress = move || session.with(|s| s.as_ref().is_some_and(|s| !s.finished()));

  // `Field` 的标签与控件是兄弟节点，`r#for` / `id` 必须配对才能点击标签聚焦输入框。
  let call_id = unique_id("morse-call");
  let serial_id = unique_id("morse-serial");

  view! {
    <section class=crate::kit::card_class()>
      <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <h2 class=card_title_class("mr-auto")>
          {move || t("morse.callsign-copying-contest-simulation")}
          <span class="ml-2 text-xs font-normal text-muted-foreground">
            {move || {
              let s = stats.get();
              tp("common.best-points-copied-up", s.best_score, &[&(s.best_score).to_string(), &(s.top_wpm).to_string()])
            }}
          </span>
        </h2>
        <button
          type="button"
          on:click=move |_| {
            stats.set(RunnerStats::default());
            save_runner(&stats.get_untracked());
          }
          class="px-2 py-0.5 text-xs text-muted-foreground transition duration-(--motion-normal) hover:bg-accent hover:text-foreground"
        >
          {move || t("morse.reset-score")}
        </button>
      </div>

      <div class="space-y-4 p-4">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div class="flex items-center gap-2">
            <span class="text-xs text-muted-foreground">{move || t("radio.speed")}</span>
            <Slider
              value=Signal::derive(move || f64::from(stats.with(|s| s.wpm)))
              on_change=Callback::new(move |v: f64| {
                stats.update(|s| s.wpm = v as u32);
                save_runner(&stats.get_untracked());
              })
              min=f64::from(MIN_WPM)
              max=f64::from(MAX_WPM)
              step=1.0
              aria_label=Signal::derive(move || t("radio.speed"))
              aria_valuetext=Signal::derive(move || format!("{} WPM", stats.with(|s| s.wpm)))
              class="w-32"
            />
            <span class="w-14 text-xs tabular-nums text-muted-foreground">{move || stats.with(|s| s.wpm)} " WPM"</span>
          </div>
          {toggle("自适应速度", |s| s.adaptive, |s, v| s.adaptive = v)}
          {toggle("截短数字（T=0 N=9）", |s| s.cut_numbers, |s, v| s.cut_numbers = v)}
          {toggle("叠听（多一个干扰台）", |s| s.pileup, |s, v| s.pileup = v)}
        </div>

        <div class=crate::kit::tile_class("flex flex-col items-center gap-3 px-4 py-6")>
          {move || {
            if in_progress() {
              let (n, score) = session.with(|s| s.as_ref().map_or((0, 0), |s| (s.attempted() + 1, s.score())));
              view! {
                <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
                  <span class="tabular-nums">{tf("common.qso", &[&(n).to_string(), &(SESSION_QSOS).to_string()])}</span>
                  <span class="tabular-nums text-muted-foreground">{tf("common.score", &[&(score).to_string()])}</span>
                  {move || {
                    let d = wpm_delta.get();
                    (d != 0).then(|| {
                      let cls = if d > 0 {
                        "tabular-nums text-win-text"
                      } else {
                        "tabular-nums text-hp-text"
                      };
                      let sign = if d > 0 { "+" } else { "" };
                      view! {
                        <span class=cls>
                          {tf("common.speed-wpm", &[(sign), &(d).to_string()])}
                        </span>
                      }
                    })
                  }}
                </div>
                <div class="flex flex-wrap items-center justify-center gap-2">
                  <PillButton on_click=Callback::new(move |_| runner.replay())>
                    {move || {
                      if playing.get() {
                        view! { <Icon kind=IconKind::AudioLines class="size-6 w-4 animate-pulse" /> }.into_any()
                      } else {
                        view! { <Icon kind=IconKind::Play class="size-6 w-4" /> }.into_any()
                      }
                    }}
                    {move || t("morse.replay")}
                  </PillButton>
                  <PillButton on_click=Callback::new(move |_| runner.skip())>
                    {move || t("exam.skip")}
                  </PillButton>
                  <PillButton on_click=Callback::new(move |_| runner.finish())>
                    {move || t("morse.end-round")}
                  </PillButton>
                  <PillButton on_click=Callback::new(move |_| runner.reveal())>
                    {move || t("morse.show-answer")}
                  </PillButton>
                </div>
                {move || {
                  stats.with(|s| s.pileup).then(|| {
                    view! {
                      <div class="text-xs text-gold-text">{move || t("morse.pile-up-the-interferer")}</div>
                    }
                  })
                }}
              }
              .into_any()
            } else {
              view! {
                <Button on_click=Callback::new(move |_| runner.start())>
                  {move || if session.with(Option::is_some) { t("exam.another-round") } else { t("morse.start-a-round-10") }}
                </Button>
              }
              .into_any()
            }
          }}
          <form
            class="flex flex-wrap items-end justify-center gap-2"
            on:submit=move |e| {
              e.prevent_default();
              runner.submit();
            }
          >
            <Field label=Signal::derive(move || t("log.callsign")) r#for=call_id.clone()>
              <Input
                id=call_id.clone()
                node_ref=call_ref
                value=call
                on_change=Callback::new(move |v: String| call.set(v))
                on_keydown=Callback::new(move |e: web_sys::KeyboardEvent| {
                  if e.key() == "Enter" && serial.with_untracked(String::is_empty) {
                    e.prevent_default();
                    focus(serial_ref);
                  }
                })
                disabled=Signal::derive(move || !in_progress())
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                size=ControlSize::Lg
                class="h-10 w-40 px-3 text-center font-mono text-lg md:text-lg uppercase tracking-widest"
              />
            </Field>
            <Field label=Signal::derive(move || t("contest.serial")) r#for=serial_id.clone()>
              <Input
                id=serial_id.clone()
                node_ref=serial_ref
                value=serial
                on_change=Callback::new(move |v: String| serial.set(v))
                disabled=Signal::derive(move || !in_progress())
                autocomplete="off"
                inputmode="numeric"
                size=ControlSize::Lg
                class="h-10 w-24 px-3 text-center font-mono text-lg md:text-lg uppercase tracking-widest"
              />
            </Field>
            <Button
              kind=ButtonKind::Submit
              class="h-10"
              disabled=Signal::derive(move || !in_progress())
            >
              {move || t("contest.log-it")}
            </Button>
          </form>
          <div aria-live="polite" class="min-h-5 text-sm">
            {move || revealed.get().map(|ex| {
              view! {
                <span class="text-muted-foreground">
                  {move || t("morse.answer")} <span class="font-mono">{format!("{} 5NN {}", ex.call, ex.serial)}</span>
                </span>
              }
            })}
            {move || last().map(|l| {
              let ok = l.result.call_ok && l.result.serial_ok;
              view! {
                <span class=if ok { "text-win-text" } else { "text-hp-text" }>
                  {if ok { "✓ " } else { "✗ " }}
                  <span class="font-mono">{format!("{} 5NN {}", l.ex.call, l.ex.serial)}</span>
                </span>
                {(!ok).then(|| view! {
                  <span class="ml-2 text-xs text-muted-foreground">
                    {tf("common.you-copied", &[(if l.call.is_empty() { "—" } else { &l.call }), (if l.serial.is_empty() { "—" } else { &l.serial })])}
                  </span>
                })}
              }
            })}
          </div>
          <p class="text-xs text-muted-foreground">{move || t("morse.after-copying-the-callsign")}</p>
        </div>

        {move || {
          session.with(|s| s.as_ref().filter(|s| s.finished()).map(|s| {
            let score = s.score();
            // `with` 只把 `s` 借到闭包结束，表格组件树需要 `'static`：把日志拷贝出来。
            let log = s.log().to_vec();
            let best = stats.with(|st| st.best_score);
            view! {
              <div class="space-y-2">
                <div class="text-sm">
                  {tf("common.round-score", &[&(score).to_string(), &(SESSION_QSOS * 3).to_string()])}
                  {(score >= best && score > 0).then(|| view! {
                    <span class="ml-2 text-win-text">{move || t("morse.new-record")}</span>
                  })}
                </div>
                <Table aria_label=crate::ui::TextValue::i18n("morse.round-log") borderless=true class="text-xs">
                  <TableHead class="text-muted-foreground">
                    <TableRow>
                      <TableHeader class="py-1 pr-3 font-normal">"#"</TableHeader>
                      <TableHeader class="py-1 pr-3 font-normal">{move || t("morse.their-call")}</TableHeader>
                      <TableHeader class="py-1 pr-3 font-normal">{move || t("morse.you-copied")}</TableHeader>
                      <TableHeader class="py-1 pr-3 font-normal">{move || t("radio.speed")}</TableHeader>
                      <TableHeader class="py-1 pr-3 font-normal">{move || t("morse.replay")}</TableHeader>
                      <TableHeader class="py-1 font-normal">{move || t("morse.score")}</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody class="font-mono">
                    {log
                      .iter()
                      .enumerate()
                      .map(|(i, l)| {
                        // 组件 children 需要 `'static`：把借来的字段先拷贝成值。
                        let their = format!("{} {}", l.ex.call, l.ex.serial);
                        let copied = format!("{} {}", l.call, l.serial);
                        let ok = l.result.call_ok && l.result.serial_ok;
                        let wpm = l.wpm;
                        let replays = l.replays;
                        let points = l.result.points;
                        view! {
                          <TableRow class="border-t">
                            <TableCell class="py-1 pr-3 text-muted-foreground">{i + 1}</TableCell>
                            <TableCell class="py-1 pr-3">{their}</TableCell>
                            <TableCell class=if ok { "py-1 pr-3" } else { "py-1 pr-3 text-hp-text" }>
                              {copied}
                            </TableCell>
                            <TableCell class="py-1 pr-3 tabular-nums">{wpm}</TableCell>
                            <TableCell class="py-1 pr-3 tabular-nums">{replays}</TableCell>
                            <TableCell class="py-1 tabular-nums">{points}</TableCell>
                          </TableRow>
                        }
                      })
                      .collect_view()}
                  </TableBody>
                </Table>
              </div>
            }
          }))
        }}

        {move || {
          let s = stats.get();
          (s.qsos > 0).then(|| {
            let rate = percent(s.calls_ok as usize, s.qsos as usize).to_string();
            let worst = s.worst_chars(8);
            view! {
              <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
                <span>{tp("common.rounds-qsos-callsign-accuracy", s.sessions, &[&(s.sessions).to_string(), &(s.qsos).to_string(), &rate])}</span>
                {(!worst.is_empty()).then(|| view! {
                  <span class="flex flex-wrap items-center gap-1">
                    {move || t("morse.frequent-misses")}
                    {worst
                      .into_iter()
                      .map(|(c, n)| {
                        let tip = tp("common.missed-times", n, &[&(n).to_string()]);
                        view! {
                          <Tooltip label=tip>
                            <span class=pill_class()>
                              <span class="font-mono">{c.to_string()}</span>
                              <span class="ml-1 tabular-nums">{n}</span>
                            </span>
                          </Tooltip>
                        }
                      })
                      .collect_view()}
                  </span>
                })}
              </div>
            }
          })
        }}
      </div>
    </section>
  }
}
