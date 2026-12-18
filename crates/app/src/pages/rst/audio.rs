//! 两套皮肤共用的 S 档试听与听辨。试听和练习各自持有播放器，互不改动对方的状态。

use ham_web_core::rst::level_of;
use leptos::prelude::*;

use crate::i18n::t;
use crate::morse_audio::{begin_resume_context, play_tone};
use crate::ui::push_error;

#[derive(Clone, Copy)]
pub(super) struct SignalPlayer {
  generation: StoredValue<u32>,
  pub played: RwSignal<bool>,
}

impl SignalPlayer {
  pub fn new() -> Self {
    Self {
      generation: StoredValue::new(0),
      played: RwSignal::new(false),
    }
  }

  pub fn preview(self, index: usize) {
    self.play(index, 0.7);
  }

  pub fn listen(self, index: usize) {
    self.play(index, 0.8);
  }

  pub fn reset(self) {
    self.generation.update_value(|g| *g = g.wrapping_add(1));
    self.played.set(false);
  }

  fn play(self, index: usize, duration: f64) {
    self.generation.update_value(|g| *g = g.wrapping_add(1));
    let current = self.generation.get_value();
    // 音频上下文创建与 resume() 在点击回调里同步发起，避免 Safari / iOS 视为非手势触发。
    let pending = begin_resume_context();
    leptos::task::spawn_local(async move {
      let resumed = match pending {
        Ok((ctx, resume)) => resume.await.map(|_| ctx),
        Err(err) => Err(err),
      };
      // 浏览器恢复音频时可能已换题（甚至再次抽到同一档）、重试或离开页面。
      if self.generation.try_get_value() != Some(current) {
        return;
      }
      let result = resumed.and_then(|ctx| play_tone(&ctx, 700.0, level_of(index), duration));
      self.played.set(result.is_ok());
      if result.is_err() {
        push_error(t("knowledge.rst-audio-failed"));
      }
    });
  }
}
