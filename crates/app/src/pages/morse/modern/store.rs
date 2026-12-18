//! 现代风莫尔斯的本地存档：四份统计各有一个响应式信号，信道列与训练器共用同一份，
//! 改完显式落盘（key 与像素风完全一致：`morse-koch` / `morse-runner` / `morse-stats` /
//! `morse-send`）。

use ham_web_core::cw_runner::RunnerStats;
use ham_web_core::koch::KochProgress;
use ham_web_core::morse_store::{MorseStats, SendStats};
use leptos::prelude::*;

use super::super::{
  load_koch, load_runner, load_send, load_stats, save_koch, save_runner, save_send, save_stats,
};

/// 页面级存档信号（`Copy`，由 `ModernMorsePage` 提供上下文）。
#[derive(Clone, Copy)]
pub(super) struct Store {
  pub(super) koch: RwSignal<KochProgress>,
  pub(super) runner: RwSignal<RunnerStats>,
  pub(super) decode: RwSignal<MorseStats>,
  pub(super) send: RwSignal<SendStats>,
  /// 发报当前连对（仅本会话，不落盘；信道列读数要跟着实时变）。
  pub(super) send_streak: RwSignal<usize>,
}

impl Store {
  pub(super) fn load() -> Self {
    Self {
      koch: RwSignal::new(load_koch()),
      runner: RwSignal::new(load_runner()),
      decode: RwSignal::new(load_stats()),
      send: RwSignal::new(load_send()),
      send_streak: RwSignal::new(0),
    }
  }

  pub(super) fn save_koch(self) {
    self.koch.with_untracked(save_koch);
  }

  pub(super) fn save_runner(self) {
    self.runner.with_untracked(save_runner);
  }

  pub(super) fn save_decode(self) {
    self.decode.with_untracked(save_stats);
  }

  pub(super) fn save_send(self) {
    self.send.with_untracked(save_send);
  }
}

/// 在页面根组件提供存档上下文。
pub(super) fn provide_store() -> Store {
  let store = Store::load();
  provide_context(store);
  store
}

/// 读取存档上下文。
pub(super) fn use_store() -> Store {
  expect_context::<Store>()
}
