//! 呼号抄收（竞赛模拟）：每轮 10 个通联，对方发「呼号 5NN 序号」。
//! 速度 / 自适应 / 截短数字 / 叠听三开关、重播 / 跳过 / 看答案 / 立即结束、双输入、
//! 本轮日志、结束后得分与新纪录、累计统计与常错字符；统计写入 `morse-runner`。

use ham_web_core::cw_runner::{MAX_WPM, MIN_WPM, RunnerStats, SESSION_QSOS};
use ham_web_core::koch::farnsworth;
use leptos::prelude::*;

use super::super::callsign_session::{Runner, focus};
use super::super::percent;
use super::store::use_store;
use super::studio::use_studio;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::{MIcon, ModernIcon, ModernSwitchRow};
use crate::ui::{
  Button, ButtonKind, Field, Input, Knob, Size, Table, TableBody, TableCell, TableDensity,
  TableHead, TableHeader, TableRow, TextValue, Tooltip, Variant,
};
use crate::util::unique_id;

#[component]
pub(super) fn MorseCallsign() -> impl IntoView {
  let store = use_store();
  let studio = use_studio();
  let stats = store.runner;
  let runner = Runner::new(
    stats,
    studio.seq,
    move |decoy, target, wpm| {
      let timing = farnsworth(f64::from(wpm), f64::from(wpm));
      let note = tf(
        "morse.playback-text-note",
        &[&wpm.to_string(), &studio.tone().to_string()],
      );
      let label = t("shell.callsign-copy");
      match decoy {
        Some(d) => studio.play_pileup(d, target, timing, label, note),
        None => studio.play(label, target, timing, note),
      }
      .map(|ticket| ticket.seq)
    },
    move |seq| studio.stop_if_current(seq),
  );
  let Runner {
    session,
    call,
    serial,
    wpm_delta,
    revealed,
    call_ref,
    serial_ref,
    ..
  } = runner;

  let reset_score = move || {
    stats.set(RunnerStats::default());
    store.save_runner();
    wpm_delta.set(0);
  };

  let in_progress = move || session.with(|s| s.as_ref().is_some_and(|s| !s.finished()));
  let finished = move || session.with(|s| s.as_ref().is_some_and(|s| s.finished()));
  let last = move || session.with(|s| s.as_ref().and_then(|s| s.log().last().cloned()));

  let call_id = unique_id("morse-call");
  let serial_id = unique_id("morse-serial");

  view! {
    <div class="md-morse-stage-head">
      <div>
        <h3>{move || t("shell.callsign-copy")}</h3>
        <p>{move || t("morse.runner-meta")}</p>
      </div>
      <div class="md-morse-stage-actions">
        <Button variant=Variant::Ghost size=Size::Sm on_click=Callback::new(move |_| reset_score())>
          {move || t("morse.runner-reset-score")}
        </Button>
        <Button
          variant=Variant::Ghost
          size=Size::Sm
          disabled=Signal::derive(move || !in_progress())
          on_click=Callback::new(move |_| runner.finish())
        >
          {move || t("morse.runner-end-now")}
        </Button>
      </div>
    </div>

    <div class="md-morse-runner-config">
      <Knob
        value=Signal::derive(move || f64::from(stats.with(|s| s.wpm)))
        on_change=Callback::new(move |v: f64| {
          stats.update(|s| s.wpm = v.round() as u32);
          store.save_runner();
        })
        min=f64::from(MIN_WPM)
        max=f64::from(MAX_WPM)
        step=1.0
        label=TextValue::i18n("radio.speed")
        aria_label=TextValue::i18n("radio.speed")
        readout=Signal::derive(move || stats.with(|s| s.wpm).to_string())
        unit="WPM"
        aria_valuetext=Signal::derive(move || format!("{} WPM", stats.with(|s| s.wpm)))
      />
      <div class="md-morse-switches">
        <ModernSwitchRow
          label=TextValue::i18n("morse.adaptive-speed")
          checked=Signal::derive(move || stats.with(|s| s.adaptive))
          on_change=Callback::new(move |on: bool| {
            stats.update(|s| s.adaptive = on);
            store.save_runner();
          })
        />
        <ModernSwitchRow
          label=TextValue::i18n("morse.runner-cut")
          checked=Signal::derive(move || stats.with(|s| s.cut_numbers))
          on_change=Callback::new(move |on: bool| {
            stats.update(|s| s.cut_numbers = on);
            store.save_runner();
          })
        />
        <ModernSwitchRow
          label=TextValue::i18n("knowledge.pileup-one-extra-interfering")
          checked=Signal::derive(move || stats.with(|s| s.pileup))
          on_change=Callback::new(move |on: bool| {
            stats.update(|s| s.pileup = on);
            store.save_runner();
          })
        />
      </div>
    </div>

    <div class="md-morse-session">
      <span class="md-mono">
        {move || {
          let shown = session.with(|s| match s.as_ref() {
            None => 0,
            Some(s) if s.finished() => SESSION_QSOS,
            Some(s) => (s.attempted() + 1).min(SESSION_QSOS),
          });
          tf(
            "morse.runner-qso",
            &[&shown.to_string(), &SESSION_QSOS.to_string()],
          )
        }}
      </span>
      <span class="md-mono">
        {move || {
          let score = session.with(|s| s.as_ref().map_or(0, |s| s.score()));
          tf("common.score", &[&score.to_string()])
        }}
      </span>
      {move || {
        let d = wpm_delta.get();
        (d != 0).then(|| {
          let sign = format!("{d:+}");
          let tone = if d > 0 { "up" } else { "down" };
          view! {
            <span class="md-morse-delta md-mono" data-tone=tone>
              {tf("morse.runner-delta", &[&sign])}
            </span>
          }
        })
      }}
      <div class="md-morse-session-actions">
        {move || {
          if in_progress() {
            view! {
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=Callback::new(move |_| runner.replay())
              >
                <ModernIcon kind=MIcon::Play class="md-morse-btn-icon" />
                {move || t("morse.replay-button")}
              </Button>
              <Button variant=Variant::Ghost size=Size::Sm on_click=Callback::new(move |_| runner.skip())>
                {move || t("exam.skip")}
              </Button>
              <Button variant=Variant::Ghost size=Size::Sm on_click=Callback::new(move |_| runner.reveal())>
                {move || t("morse.show-answer")}
              </Button>
            }
            .into_any()
          } else if finished() {
            view! {
              <Button variant=Variant::Outline size=Size::Sm on_click=Callback::new(move |_| runner.start())>
                {move || t("exam.another-round")}
              </Button>
            }
            .into_any()
          } else {
            view! {
              <Button variant=Variant::Default size=Size::Sm on_click=Callback::new(move |_| runner.start())>
                {move || t("morse.start-a-round-10")}
              </Button>
            }
            .into_any()
          }
        }}
      </div>
    </div>

    <div class="md-morse-runner-main">
      <form
        class="md-morse-runner-fields"
        on:submit=move |ev| {
          ev.prevent_default();
          runner.submit();
        }
      >
        <Field label=TextValue::i18n("log.callsign") r#for=call_id.clone()>
          <Input
            id=call_id.clone()
            node_ref=call_ref
            value=call
            on_change=Callback::new(move |v: String| call.set(v))
            on_keydown=Callback::new(move |ev: web_sys::KeyboardEvent| {
              if ev.key() == "Enter" && serial.with_untracked(String::is_empty) {
                ev.prevent_default();
                focus(serial_ref);
              }
            })
            disabled=Signal::derive(move || !in_progress())
            autocomplete="off"
            autocapitalize="characters"
            spellcheck="false"
            aria_label=Signal::derive(move || t("morse.runner-call-aria"))
            class="md-morse-input md-mono"
          />
        </Field>
        <Field label=TextValue::i18n("contest.serial") r#for=serial_id.clone()>
          <Input
            id=serial_id.clone()
            node_ref=serial_ref
            value=serial
            on_change=Callback::new(move |v: String| serial.set(v))
            disabled=Signal::derive(move || !in_progress())
            autocomplete="off"
            inputmode="numeric"
            aria_label=Signal::derive(move || t("morse.runner-serial-aria"))
            class="md-morse-input md-morse-input--short md-mono"
          />
        </Field>
        <Button
          kind=ButtonKind::Submit
          variant=Variant::Default
          class="md-morse-runner-submit"
          disabled=Signal::derive(move || !in_progress())
        >
          {move || t("contest.log-it")}
        </Button>
      </form>

      <div
        class="md-morse-verdict"
        data-tone=move || {
          if revealed.get().is_some() {
            "blue"
          } else {
            match last() {
              Some(l) if l.result.call_ok && l.result.serial_ok => "right",
              Some(_) => "wrong",
              None => "idle",
            }
          }
        }
        role="status"
        aria-live="polite"
      >
        {move || {
          if let Some(ex) = revealed.get() {
            tf(
              "morse.runner-reveal",
              &[&ex.call, &ex.serial.to_string()],
            )
          } else if let Some(l) = last() {
            if l.result.call_ok && l.result.serial_ok {
              tf(
                "morse.runner-verdict-right",
                &[&l.ex.call, &l.ex.serial.to_string()],
              )
            } else {
              let copied_call = if l.call.is_empty() { "—" } else { &l.call };
              let copied_serial = if l.serial.is_empty() { "—" } else { &l.serial };
              tf(
                "morse.runner-verdict-wrong",
                &[
                  &l.ex.call,
                  &l.ex.serial.to_string(),
                  copied_call,
                  copied_serial,
                ],
              )
            }
          } else {
            t("morse.runner-verdict-idle")
          }
        }}
      </div>
      <p class="md-morse-runner-note">{move || t("morse.runner-note")}</p>
    </div>

    {move || {
      let log = session.with(|s| s.as_ref().map(|s| s.log().to_vec()).unwrap_or_default());
      if log.is_empty() {
        return ().into_any();
      }
      view! {
        <div class="md-morse-log">
          <span class="md-label">{move || t("morse.round-log")}</span>
          <Table
            aria_label=TextValue::i18n("morse.round-log")
            borderless=true
            density=TableDensity::Compact
            class="md-morse-log-table"
          >
            <TableHead>
              <TableRow>
                <TableHeader>{"#"}</TableHeader>
                <TableHeader>{move || t("morse.their-call")}</TableHeader>
                <TableHeader>{move || t("morse.log-copied")}</TableHeader>
                <TableHeader>"WPM"</TableHeader>
                <TableHeader>{move || t("morse.replay")}</TableHeader>
                <TableHeader>{move || t("contest.points")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody class="font-mono">
              {log
                .into_iter()
                .enumerate()
                .map(|(i, l)| {
                  let their = format!("{} {}", l.ex.call, l.ex.serial);
                  let copied = format!("{} {}", l.call, l.serial);
                  let ok = l.result.call_ok && l.result.serial_ok;
                  let wpm = l.wpm;
                  let replays = l.replays;
                  let points = l.result.points;
                  view! {
                    <TableRow>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>{their}</TableCell>
                      <TableCell class=if ok { "" } else { "md-morse-log-wrong" }>{copied}</TableCell>
                      <TableCell>{wpm}</TableCell>
                      <TableCell>{replays}</TableCell>
                      <TableCell>{points}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </div>
      }
      .into_any()
    }}

    {move || {
      session.with(|s| {
        s.as_ref().filter(|s| s.finished()).map(|s| {
          let score = s.score();
          let best = stats.with(|st| st.best_score);
          view! {
            <div class="md-morse-runner-result">
              {tf(
                "common.round-score",
                &[&score.to_string(), &(SESSION_QSOS * 3).to_string()],
              )}
              {(score >= best && score > 0).then(|| {
                view! { <span class="md-morse-levelup">{move || t("morse.new-record")}</span> }
              })}
            </div>
          }
        })
      })
    }}

    {move || {
      let s = stats.get();
      (s.qsos > 0).then(|| {
        let rate = percent(s.calls_ok as usize, s.qsos as usize);
        let worst = s.worst_chars(8);
        view! {
          <div class="md-morse-runner-summary">
            <span>
              {tp(
                "common.rounds-qsos-callsign-accuracy",
                s.sessions,
                &[
                  &s.sessions.to_string(),
                  &s.qsos.to_string(),
                  &rate.to_string(),
                ],
              )}
            </span>
            {(!worst.is_empty()).then(|| {
              view! {
                <span class="md-morse-misses">
                  <span class="md-morse-note">{move || t("morse.frequent-misses")}</span>
                  {worst
                    .into_iter()
                    .map(|(c, n)| {
                      let tip = tp("common.missed-times", n, &[&n.to_string()]);
                      view! {
                        <Tooltip label=tip>
                          <b class="md-morse-miss md-mono">{c.to_string()}</b>
                        </Tooltip>
                      }
                    })
                    .collect_view()}
                </span>
              }
            })}
          </div>
        }
      })
    }}
  }
}
