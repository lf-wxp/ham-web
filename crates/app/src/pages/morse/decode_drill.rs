//! 两套皮肤共用的解码练习会话：出题 / 判分 / 自适应调速 / 自动换题 / 重置。
//!
//! 视图只负责渲染与各自的播放细节：现代风把播放交给 `Studio`（台面回执 + 时间线高亮），
//! 像素风走本地播放定时器；状态迁移与判分都在这里，避免两套皮肤各自漂移。

use std::time::Duration;

use ham_web_core::koch::{Timing, farnsworth};
use ham_web_core::morse_store::{MorseStats, TrainerSettings};
use ham_web_core::morse_trainer::next_decode_wpm;
use leptos::html;
use leptos::prelude::*;

use super::{
  Feedback, Mode, Question, Scope, Target, draw_question, load_trainer_settings,
  save_trainer_settings,
};

/// 解码练习会话（`Copy`，由组件在自身 Owner 内创建）。
#[derive(Clone, Copy)]
pub(super) struct DecodeSession {
  pub(super) mode: RwSignal<Mode>,
  pub(super) scope: RwSignal<Scope>,
  pub(super) target: RwSignal<Target>,
  pub(super) wpm: RwSignal<f64>,
  pub(super) eff_wpm: RwSignal<f64>,
  pub(super) adaptive: RwSignal<bool>,
  pub(super) current: RwSignal<Question>,
  pub(super) options: RwSignal<Vec<String>>,
  pub(super) answer: RwSignal<String>,
  pub(super) feedback: RwSignal<Option<Feedback>>,
  pub(super) chosen: RwSignal<Option<String>>,
  pub(super) revealed: RwSignal<bool>,
  /// 当前播放票据（0 表示没有进行中的播放）；由各自播放实现解释。
  pub(super) ticket: RwSignal<u32>,
  advance_gen: RwSignal<u32>,
  stats: RwSignal<MorseStats>,
  save_stats: Callback<()>,
  input_ref: NodeRef<html::Input>,
  play_audio: Callback<(), Option<u32>>,
  stop_audio: Callback<u32>,
}

impl DecodeSession {
  /// `play` 返回本次播放的票据（失败返回 `None`）；`stop` 按票据停止自己发起的播放。
  pub(super) fn new(
    stats: RwSignal<MorseStats>,
    save_stats: Callback<()>,
    input_ref: NodeRef<html::Input>,
    play: impl Fn(&Question, Timing, Mode, f64) -> Option<u32> + Send + Sync + 'static,
    stop: impl Fn(u32) + Send + Sync + 'static,
  ) -> Self {
    let initial = load_trainer_settings();
    let mode = RwSignal::new(initial.mode);
    let scope = RwSignal::new(initial.scope);
    let target = RwSignal::new(initial.target);
    let wpm = RwSignal::new(initial.wpm);
    let eff_wpm = RwSignal::new(initial.eff_wpm);
    let adaptive = RwSignal::new(initial.adaptive);
    let (first_q, first_opts) =
      stats.with_untracked(|s| draw_question(s, initial.scope, initial.target, initial.mode));
    let current = RwSignal::new(first_q);
    let options = RwSignal::new(first_opts);
    let answer = RwSignal::new(String::new());
    let feedback = RwSignal::new(None::<Feedback>);
    let chosen = RwSignal::new(None::<String>);
    let revealed = RwSignal::new(false);
    let ticket = RwSignal::new(0u32);
    let advance_gen = RwSignal::new(0u32);
    let play_audio = Callback::new(move |()| {
      let question = current.get_untracked();
      let speed = wpm.get_untracked();
      let timing = farnsworth(speed, eff_wpm.get_untracked());
      play(&question, timing, mode.get_untracked(), speed).filter(|&seq| seq != 0)
    });
    let stop_audio = Callback::new(move |seq: u32| stop(seq));
    Self {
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
      advance_gen,
      stats,
      save_stats,
      input_ref,
      play_audio,
      stop_audio,
    }
  }

  fn draw(self) -> (Question, Vec<String>) {
    self.stats.with_untracked(|s| {
      draw_question(
        s,
        self.scope.get_untracked(),
        self.target.get_untracked(),
        self.mode.get_untracked(),
      )
    })
  }

  fn persist(self) {
    save_trainer_settings(&TrainerSettings {
      mode: self.mode.get_untracked(),
      scope: self.scope.get_untracked(),
      target: self.target.get_untracked(),
      wpm: self.wpm.get_untracked(),
      eff_wpm: self.eff_wpm.get_untracked(),
      adaptive: self.adaptive.get_untracked(),
    });
  }

  fn focus_input(self) {
    if let Some(el) = self.input_ref.get_untracked() {
      let _ = el.focus();
    }
  }

  /// 播放当前题目并记录票据；播放失败（无音频设备等）不留下旧票据。
  pub(super) fn play_now(self) {
    self.ticket.set(self.play_audio.run(()).unwrap_or(0));
  }

  /// 停止当前播放并切到下一题（手动跳题、换模式/范围/类型、重置统计都走这里）。
  pub(super) fn next(self) {
    let ticket = self.ticket.get_untracked();
    if ticket != 0 {
      self.stop_audio.run(ticket);
      self.ticket.set(0);
    }
    self.advance_gen.update(|g| *g = g.wrapping_add(1));
    let (q, opts) = self.draw();
    self.current.set(q);
    self.options.set(opts);
    self.answer.set(String::new());
    self.feedback.set(None);
    self.chosen.set(None);
    self.revealed.set(false);
    self.focus_input();
  }

  /// 提交一次作答。答对后 700 ms 自动换题；答错保留本题并清空输入。
  pub(super) fn submit(self, raw: String) {
    if self.revealed.get_untracked()
      || self
        .feedback
        .with_untracked(|f| f.as_ref().is_some_and(|f| f.ok))
    {
      return;
    }
    let question = self.current.get_untracked();
    let Some(ok) = question.grade(
      &raw,
      &mut self.stats.write(),
      &crate::util::local_today(),
      self.wpm.get_untracked(),
    ) else {
      return;
    };
    if self.adaptive.get_untracked() {
      self.wpm.update(|v| *v = next_decode_wpm(*v, ok));
      self.persist();
    }
    self.save_stats.run(());
    self.feedback.set(Some(Feedback { ok, question }));
    // 整句选项保留空格，判分时才忽略，否则错选项无法与原按钮匹配。
    self.chosen.set(Some(raw));
    if ok {
      let seq = self.advance_gen.get_untracked();
      set_timeout(
        move || {
          if self.advance_gen.try_get_untracked() == Some(seq) {
            self.next();
          }
        },
        Duration::from_millis(700),
      );
    } else {
      self.answer.set(String::new());
      self.focus_input();
    }
  }

  /// 看答案（不计入统计，阻止提交）；同时取消答对后的自动换题定时器。
  pub(super) fn reveal(self) {
    self.advance_gen.update(|g| *g = g.wrapping_add(1));
    self.feedback.set(None);
    self.chosen.set(None);
    self.revealed.set(true);
  }

  pub(super) fn reset_stats(self) {
    self.stats.set(MorseStats::default());
    self.save_stats.run(());
    self.next();
  }

  pub(super) fn change_mode(self, mode: Mode) {
    self.mode.set(mode);
    self.persist();
    self.next();
  }

  pub(super) fn change_target(self, target: Target) {
    self.target.set(target);
    self.persist();
    self.next();
  }

  pub(super) fn change_scope(self, scope: Scope) {
    self.scope.set(scope);
    if scope == Scope::Weak {
      self.target.set(Target::Single);
    }
    self.persist();
    self.next();
  }

  pub(super) fn set_wpm(self, wpm: f64) {
    self.wpm.set(wpm);
    self.persist();
  }

  pub(super) fn set_eff_wpm(self, eff_wpm: f64) {
    self.eff_wpm.set(eff_wpm);
    self.persist();
  }

  pub(super) fn set_adaptive(self, adaptive: bool) {
    self.adaptive.set(adaptive);
    self.persist();
  }

  /// 绑定解码练习快捷键：空格重播、→ 下一题、选择模式 1–4 选项。
  pub(super) fn use_keys(self, active: Signal<bool>) {
    super::decode_keys::use_decode_keys(
      active,
      move || self.play_now(),
      move || self.next(),
      move |index| {
        if self.mode.get_untracked() != Mode::Choice
          || self.feedback.with_untracked(Option::is_some)
          || self.revealed.get_untracked()
        {
          return false;
        }
        let Some(option) = self.options.with_untracked(|opts| opts.get(index).cloned()) else {
          return false;
        };
        self.submit(option);
        true
      },
    );
  }
}
