//! 现代风播放台：所有码表 / 试听 / 训练播放都经过这里，统一写台面的播放回执，
//! 并给每次播放一个递增序号，供各组件判断自己的高亮是否仍是当前播放（连续点两条时
//! 上一段的收尾定时器不会把新一段的状态改回待播放）。

use std::time::Duration;

use ham_web_core::koch::{Timing, farnsworth};
use leptos::prelude::*;

use super::super::CARD_WPM;
use crate::i18n::{t, tf};
use crate::morse_audio::{morse_symbol_times, play_morse_timed_with, play_pileup, stop_morse};
use crate::morse_settings::{MorseSettingsCtx, use_morse_settings};

/// 台面播放回执的正在播放内容。
#[derive(Clone, Debug, PartialEq, Eq)]
pub(super) struct Playback {
  pub(super) label: String,
  pub(super) note: String,
}

/// 只有当前持票人能更新台面或结束播放。
#[derive(Clone, Copy, Debug)]
pub(super) struct PlayTicket {
  pub(super) seq: u32,
}

/// 播放台上下文（`Copy`）。
#[derive(Clone, Copy)]
pub(super) struct Studio {
  pub(super) playback: RwSignal<Option<Playback>>,
  /// 全局播放序号；每开始一次播放递增，`try_get_untracked` 失败表示组件已卸载。
  pub(super) seq: RwSignal<u32>,
  // 码表项的字符或专用符号在整张表中唯一。训练播放时不选中任何行。
  pub(super) entry: RwSignal<Option<&'static str>>,
  pub(super) position: RwSignal<Option<usize>>,
  settings: MorseSettingsCtx,
}

impl Studio {
  /// 在页面根组件提供上下文。
  pub(super) fn provide() -> Self {
    let studio = Self {
      playback: RwSignal::new(None),
      seq: RwSignal::new(0),
      entry: RwSignal::new(None),
      position: RwSignal::new(None),
      settings: use_morse_settings(),
    };
    on_cleanup(move || {
      if studio.playback.try_with_untracked(Option::is_some) == Some(true) {
        stop_morse();
      }
    });
    provide_context(studio);
    studio
  }

  /// 当前音调（Hz，非响应式读取：事件回调里用）。
  pub(super) fn tone(self) -> u32 {
    self.settings.settings.get_untracked().tone_hz
  }

  fn begin(self, duration: f64, label: String, note: String) -> PlayTicket {
    let seq = self.seq.get_untracked().wrapping_add(1).max(1);
    self.seq.set(seq);
    self.entry.set(None);
    self.position.set(None);
    self.playback.set(Some(Playback { label, note }));
    set_timeout(
      move || {
        if self.seq.try_get_untracked() == Some(seq) {
          self.clear();
        }
      },
      Duration::from_secs_f64(duration.max(0.12)),
    );
    PlayTicket { seq }
  }

  fn clear(self) {
    self.playback.set(None);
    self.entry.set(None);
    self.position.set(None);
  }

  pub(super) fn stop_if_current(self, seq: u32) {
    if seq != 0 && self.seq.try_get_untracked() == Some(seq) {
      self.seq.set(seq.wrapping_add(1).max(1));
      if self.playback.with_untracked(Option::is_some) {
        stop_morse();
        self.clear();
      }
    }
  }

  pub(super) fn playing(self, seq: u32) -> bool {
    seq != 0 && self.seq.get() == seq && self.playback.with(Option::is_some)
  }

  /// 码表按符号、看码按字符推进；抢播后旧回调既不能点亮新行，也不能清掉新行。
  pub(super) fn highlight(self, ticket: PlayTicket, times: &[(f64, f64)]) {
    for (i, &(start, _)) in times.iter().enumerate() {
      set_timeout(
        move || {
          if self.seq.try_get_untracked() == Some(ticket.seq)
            && self.playback.try_with_untracked(Option::is_some) == Some(true)
          {
            self.position.set(Some(i));
          }
        },
        Duration::from_secs_f64(start),
      );
    }
  }

  pub(super) fn play_entry(self, label: &'static str, code: &str) {
    let timing = farnsworth(CARD_WPM, CARD_WPM);
    let note = tf(
      "morse.playback-code-note",
      &[code, &format!("{CARD_WPM:.0}")],
    );
    if let Some(ticket) = self.play(label.to_owned(), code, timing, note) {
      self.entry.set(Some(label));
      self.highlight(ticket, &morse_symbol_times(code, timing));
    }
  }

  pub(super) fn active_symbol(self, label: &'static str) -> Signal<Option<usize>> {
    Signal::derive(move || {
      if self.entry.get() == Some(label) {
        self.position.get()
      } else {
        None
      }
    })
  }

  /// 播放一段点划序列；没有 AudioContext 时只给 toast 文字回执，不伪造播放成功。
  pub(super) fn play(
    self,
    label: String,
    code: &str,
    timing: Timing,
    note: String,
  ) -> Option<PlayTicket> {
    let s = self.settings.settings.get_untracked();
    let duration = play_morse_timed_with(code, timing, s.tone_hz as f32, s.volume.clamp(0.0, 1.0));
    if duration <= 0.0 {
      crate::ui::push_info(t("morse.audio-unavailable"));
      return None;
    }
    Some(self.begin(duration, label, note))
  }

  /// 叠听：干扰台（较低音调）先发，重叠后发目标台。
  pub(super) fn play_pileup(
    self,
    decoy: &str,
    target: &str,
    timing: Timing,
    label: String,
    note: String,
  ) -> Option<PlayTicket> {
    let s = self.settings.settings.get_untracked();
    let duration = play_pileup(
      decoy,
      target,
      timing,
      s.tone_hz as f32,
      s.volume.clamp(0.0, 1.0),
    );
    if duration <= 0.0 {
      crate::ui::push_info(t("morse.audio-unavailable"));
      return None;
    }
    Some(self.begin(duration, label, note))
  }
}

/// 读取播放台上下文。
pub(super) fn use_studio() -> Studio {
  expect_context::<Studio>()
}
