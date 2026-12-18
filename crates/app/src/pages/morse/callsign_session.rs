//! 两套皮肤共用的呼号抄收交互。出题与结算在 core；这里负责输入、落盘与播放生命周期。

use std::time::Duration;

use ham_web_core::cw_runner::{Attempt, Exchange, RunnerStats, Session};
use ham_web_core::morse_trainer::encode_text;
use leptos::html;
use leptos::prelude::*;

use super::save_runner;
use crate::util::random;

/// 等输入框随状态解除禁用后再聚焦；下一帧到来前也可能已经离页。
pub(super) fn focus(r: NodeRef<html::Input>) {
  request_animation_frame(move || {
    if let Some(Some(el)) = r.try_get_untracked() {
      let _ = el.focus();
    }
  });
}

#[derive(Clone, Copy)]
pub(super) struct Runner {
  pub(super) session: RwSignal<Option<Session>>,
  pub(super) call: RwSignal<String>,
  pub(super) serial: RwSignal<String>,
  pub(super) wpm_delta: RwSignal<i32>,
  pub(super) revealed: RwSignal<Option<Exchange>>,
  pub(super) call_ref: NodeRef<html::Input>,
  pub(super) serial_ref: NodeRef<html::Input>,
  pub(super) ticket: RwSignal<Option<u32>>,
  stats: RwSignal<RunnerStats>,
  audio_seq: RwSignal<u32>,
  pending: StoredValue<Option<TimeoutHandle>>,
  play_audio: Callback<(), Option<u32>>,
  stop_audio: Callback<u32>,
}

impl Runner {
  pub(super) fn new(
    stats: RwSignal<RunnerStats>,
    audio_seq: RwSignal<u32>,
    play: impl Fn(Option<&str>, &str, u32) -> Option<u32> + Send + Sync + 'static,
    stop: impl Fn(u32) + Send + Sync + 'static,
  ) -> Self {
    let session = RwSignal::new(None::<Session>);
    let runner = Self {
      session,
      call: RwSignal::new(String::new()),
      serial: RwSignal::new(String::new()),
      wpm_delta: RwSignal::new(0),
      revealed: RwSignal::new(None),
      call_ref: NodeRef::new(),
      serial_ref: NodeRef::new(),
      ticket: RwSignal::new(None),
      stats,
      audio_seq,
      pending: StoredValue::new(None),
      play_audio: Callback::new(move |()| {
        let (cut, wpm) = stats.with_untracked(|s| (s.cut_numbers, s.wpm));
        let (decoy, target) = session.with_untracked(|s| {
          let (target, decoy) = s.as_ref()?.question()?;
          Some((
            decoy.map(|d| encode_text(&d.text(cut))),
            encode_text(&target.text(cut)),
          ))
        })?;
        play(decoy.as_deref(), &target, wpm).filter(|&seq| seq != 0)
      }),
      stop_audio: Callback::new(stop),
    };
    on_cleanup(move || runner.stop());
    runner
  }

  fn cancel_pending(self) {
    if let Some(Some(timer)) = self.pending.try_update_value(Option::take) {
      timer.clear();
    }
  }

  fn play(self) {
    self.cancel_pending();
    self.ticket.set(self.play_audio.run(()));
  }

  fn stop(self) {
    self.cancel_pending();
    if let Some(Some(seq)) = self.ticket.try_update(Option::take)
      && self.audio_seq.try_get_untracked() == Some(seq)
    {
      self.stop_audio.run(seq);
    }
  }

  fn play_later(self) {
    self.cancel_pending();
    // 记录时可能早已被别的训练器抢播，因此只能拿自己的票，不能借用此刻的全局序号。
    let Some(seq) = self.ticket.get_untracked() else {
      return;
    };
    let timer = set_timeout_with_handle(
      move || {
        if self.ticket.try_get_untracked() != Some(Some(seq)) {
          return;
        }
        self.pending.set_value(None);
        if self.audio_seq.try_get_untracked() == Some(seq) {
          self.play();
        }
      },
      Duration::from_millis(500),
    );
    self.pending.set_value(timer.ok());
  }

  fn clear_inputs(self) {
    self.call.set(String::new());
    self.serial.set(String::new());
  }

  pub(super) fn start(self) {
    let pileup = self.stats.with_untracked(|st| st.pileup);
    self.session.set(Some(Session::new(pileup, &mut random)));
    self.revealed.set(None);
    self.wpm_delta.set(0);
    self.clear_inputs();
    focus(self.call_ref);
    self.play();
  }

  pub(super) fn replay(self) {
    self.session.update(|s| {
      if let Some(s) = s {
        s.replay();
      }
    });
    focus(self.call_ref);
    self.play();
  }

  pub(super) fn skip(self) {
    self.advance(Attempt::Skip, None);
  }

  pub(super) fn reveal(self) {
    let answer = self.session.with_untracked(|s| {
      let (target, _) = s.as_ref()?.question()?;
      Some(target.clone())
    });
    self.advance(Attempt::Skip, answer);
  }

  pub(super) fn finish(self) {
    self.advance(Attempt::Finish, self.revealed.get_untracked());
  }

  pub(super) fn submit(self) {
    let call = self.call.get_untracked();
    if call.trim().is_empty() {
      focus(self.call_ref);
      return;
    }
    self.advance(
      Attempt::Record {
        call: &call,
        serial: &self.serial.get_untracked(),
      },
      None,
    );
  }

  fn advance(self, attempt: Attempt<'_>, answer: Option<Exchange>) {
    let recorded = matches!(attempt, Attempt::Record { .. });
    let done = {
      let mut session = self.session.write();
      let Some(s) = session.as_mut() else {
        return;
      };
      let mut stats = self.stats.write();
      let before = stats.wpm;
      if !s.advance(attempt, &mut stats, &mut random) {
        return;
      }
      if recorded {
        self.wpm_delta.set(stats.wpm as i32 - before as i32);
      } else {
        self.wpm_delta.set(0);
      }
      if recorded || s.finished() {
        save_runner(&stats);
      }
      s.finished()
    };
    self.revealed.set(answer);
    self.clear_inputs();
    if done {
      self.stop();
    } else {
      focus(self.call_ref);
      if recorded {
        self.play_later();
      } else {
        self.play();
      }
    }
  }
}
