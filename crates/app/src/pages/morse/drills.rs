//! 双皮肤共用的发报按键、统计落盘与缩语自动换题。出题和判分由 core 负责。

use std::time::Duration;

use ham_web_core::exam::ChoicePick;
use ham_web_core::morse::COMMON_WORDS;
use ham_web_core::morse_store::SendStats;
use ham_web_core::morse_trainer::{AbbrevQuiz, SendRound, SendTarget};
use leptos::prelude::*;

use crate::morse_audio::{start_tone, stop_tone};
use crate::morse_settings::use_morse_settings;
use crate::util::random;

/// 单词抄收的播放速度（WPM）。
pub(super) const WORD_COPY_WPM: f64 = 18.0;

#[derive(Clone, Copy)]
pub(super) struct SendDrill {
  pub(super) kind: RwSignal<SendTarget>,
  pub(super) round: RwSignal<SendRound>,
  pub(super) pressing: Signal<bool>,
  pub(super) judge_disabled: Signal<bool>,
  pub(super) on_down: Callback<()>,
  pub(super) on_up: Callback<()>,
  pub(super) change_kind: Callback<String>,
  pub(super) judge: Callback<()>,
  pub(super) clear: Callback<()>,
  pub(super) next: Callback<()>,
  pub(super) reset_stats: Callback<()>,
}

/// 现代风的信道列也要读发报成绩，信号与存档入口由各自页面提供。
pub(super) fn use_send(
  stats: RwSignal<SendStats>,
  streak: RwSignal<usize>,
  save: impl Fn() + Copy + Send + Sync + 'static,
) -> SendDrill {
  let settings = use_morse_settings();
  let kind = RwSignal::new(SendTarget::Char);
  let round = RwSignal::new(SendRound::default());
  let pressed_at = RwSignal::new(None::<f64>);
  let pressing = Signal::derive(move || pressed_at.get().is_some());
  let judge_disabled = Signal::derive(move || pressing.get() || !round.with(SendRound::can_judge));

  let on_down = Callback::new(move |()| {
    if pressed_at.get_untracked().is_some() {
      return;
    }
    pressed_at.set(Some(js_sys::Date::now()));
    let s = settings.settings.get_untracked();
    start_tone(s.tone_hz as f32, s.volume.clamp(0.0, 1.0));
  });
  // 松开、移出、失焦可能接连触发；重拍、换题和卸载也要结束侧音，但不补记点划。
  let release = move || {
    let start = pressed_at.try_get_untracked().flatten()?;
    let _ = pressed_at.try_set(None);
    stop_tone();
    Some(start)
  };
  on_cleanup(move || {
    release();
  });
  let on_up = Callback::new(move |()| {
    let now = js_sys::Date::now();
    if let Some(start) = release() {
      round.update(|r| r.record(now - start));
    }
  });
  let next = Callback::new(move |()| {
    release();
    round.set(SendRound::random(kind.get_untracked(), &mut random));
  });
  let change_kind = Callback::new(move |label: String| {
    if let Some(target) = SendTarget::ALL.into_iter().find(|k| k.label() == label) {
      kind.set(target);
      next.run(());
    }
  });
  let clear = Callback::new(move |()| {
    release();
    round.update(SendRound::clear);
  });
  let judge = Callback::new(move |()| {
    if pressed_at.get_untracked().is_some() {
      return;
    }
    let result = round.write().judge(&mut stats.write(), &mut streak.write());
    if result.is_some() {
      save();
    }
  });
  let reset_stats = Callback::new(move |()| {
    stats.set(SendStats::default());
    streak.set(0);
    save();
  });
  SendDrill {
    kind,
    round,
    pressing,
    judge_disabled,
    on_down,
    on_up,
    change_kind,
    judge,
    clear,
    next,
    reset_stats,
  }
}

#[derive(Clone, Copy)]
pub(super) struct AbbrevDrill {
  pub(super) quiz: RwSignal<AbbrevQuiz>,
  pub(super) pick: Memo<ChoicePick>,
  pub(super) feedback: Signal<Option<bool>>,
  pub(super) choose: Callback<usize>,
  pub(super) next: Callback<()>,
}

/// 单词抄收的会话状态与动作；正确 / 错误只在内存。
#[derive(Clone, Copy)]
pub(super) struct WordCopyDrill {
  pub(super) word: RwSignal<&'static str>,
  pub(super) input: RwSignal<String>,
  pub(super) last_input: RwSignal<String>,
  pub(super) feedback: RwSignal<Option<bool>>,
  pub(super) correct: RwSignal<usize>,
  pub(super) wrong: RwSignal<usize>,
  pub(super) play: Callback<()>,
  pub(super) check: Callback<()>,
  pub(super) next: Callback<()>,
}

/// 创建单词抄收会话；`play_word` 由皮肤注入各自的播放实现。
pub(super) fn use_word_copy(
  play_word: impl Fn(&'static str) + Send + Sync + 'static,
) -> WordCopyDrill {
  let pick = move || COMMON_WORDS[super::random_index(COMMON_WORDS.len())];
  let word = RwSignal::new(pick());
  let input = RwSignal::new(String::new());
  let last_input = RwSignal::new(String::new());
  let feedback = RwSignal::new(None::<bool>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);
  let play = Callback::new(move |()| play_word(word.get_untracked()));
  let next = Callback::new(move |()| {
    word.set(pick());
    input.set(String::new());
    last_input.set(String::new());
    feedback.set(None);
  });
  let check = Callback::new(move |()| {
    if feedback.get_untracked().is_some() {
      return;
    }
    let typed = input.get_untracked();
    // 空输入不算一次错误，避免误点「检查」拉低正确率。
    if typed.trim().is_empty() {
      return;
    }
    let ok = typed.trim().eq_ignore_ascii_case(word.get_untracked());
    last_input.set(typed);
    if ok {
      correct.update(|v| *v += 1);
    } else {
      wrong.update(|v| *v += 1);
    }
    feedback.set(Some(ok));
  });
  WordCopyDrill {
    word,
    input,
    last_input,
    feedback,
    correct,
    wrong,
    play,
    check,
    next,
  }
}

pub(super) fn use_abbrev() -> AbbrevDrill {
  let quiz = RwSignal::new(AbbrevQuiz::new(&mut random));
  // 答后只更新选项状态，题面真正变化时才替换四个按钮。
  let pick = Memo::new(move |_| quiz.with(|q| q.pick));
  let feedback = Signal::derive(move || quiz.with(AbbrevQuiz::feedback));
  let pending = StoredValue::new(None::<TimeoutHandle>);
  let cancel = move || {
    if let Some(Some(handle)) = pending.try_update_value(Option::take) {
      handle.clear();
    }
  };
  on_cleanup(cancel);
  let next = Callback::new(move |()| {
    // 只查「是否已答」不够：用户可能在上一题的 900 ms 内已手动换题并再次作答。
    cancel();
    quiz.update(|q| q.advance(&mut random));
  });
  let choose = Callback::new(move |idx| {
    if quiz.try_update(|q| q.choose(idx)) != Some(true) {
      return;
    }
    let timer = set_timeout_with_handle(
      move || {
        if pending.try_update_value(Option::take).flatten().is_some() {
          next.run(());
        }
      },
      Duration::from_millis(900),
    );
    pending.set_value(timer.ok());
  });
  AbbrevDrill {
    quiz,
    pick,
    feedback,
    choose,
    next,
  }
}
