//! 听题模式页面状态：两套皮肤共用的设置、题库、播放阶段与走带动作。
//!
//! 题源 / 随机 / 语速 / 思考 / 解析 / 位置都读写同一份 `listen-settings`；播放脚本、
//! 位置记忆与 `load_gen` 代际号只有这一处实现，现代风与像素风不各写一套。

use std::sync::Arc;

use ham_web_core::exam::shuffled;
use ham_web_core::listen::{Phase, Settings, Source, Step, script};
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;
use wasm_bindgen::JsCast;
use wasm_bindgen::prelude::*;
use wasm_bindgen_futures::JsFuture;
use web_sys::SpeechSynthesisUtterance;

use crate::data;
use crate::pages::print_sheet::{Source as Collection, load_items};
use crate::util::{random, sleep, storage, window};

const KEY: &str = "listen-settings";

/// 加载当前题源的题目：A / B / C 读本地题库，错题集 / 收藏集读本地集合（失败按空集合）。
pub(crate) async fn load_source(source: Source) -> Vec<QuestionItem> {
  let bank = match source {
    Source::A => Some(Bank::A),
    Source::B => Some(Bank::B),
    Source::C => Some(Bank::C),
    Source::Mistakes | Source::Bookmarks => None,
  };
  if let Some(b) = bank {
    return data::load_bank(None, b, false)
      .await
      .map(|qs| qs.as_ref().clone())
      .unwrap_or_default();
  }
  let collection = if source == Source::Mistakes {
    Collection::Mistakes
  } else {
    Collection::Bookmarks
  };
  load_items(collection, None)
    .await
    .into_iter()
    .map(|it| it.q)
    .collect()
}

/// 浏览器语音合成入口；不支持时为 `None`。
///
/// `speechSynthesis` 是 WebIDL 非空属性：web-sys 的 `speech_synthesis()` 会把 `undefined`
/// 也按对象返回，调用 `.cancel()` 会抛 `TypeError`。这里先按 JS 值确认属性真的存在再转换。
pub(crate) fn synth() -> Option<web_sys::SpeechSynthesis> {
  let value = js_sys::Reflect::get(&window(), &JsValue::from_str("speechSynthesis")).ok()?;
  if value.is_undefined() || value.is_null() {
    return None;
  }
  Some(value.unchecked_into())
}

/// 朗读一段中文并等待结束；部分浏览器偶尔不触发 `end`，按字数设超时兜底。
async fn say(text: &str, rate: f32) {
  let (Some(synth), Ok(u)) = (synth(), SpeechSynthesisUtterance::new_with_text(text)) else {
    return;
  };
  u.set_lang(crate::speech::content_lang());
  u.set_rate(rate);
  #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss)]
  let timeout = (text.chars().count() as f32 * 450.0 / rate) as i32 + 4000;
  let p = js_sys::Promise::new(&mut |resolve, _| {
    let done = Closure::once_into_js({
      let resolve = resolve.clone();
      move || {
        let _ = resolve.call0(&JsValue::NULL);
      }
    });
    u.set_onend(Some(done.unchecked_ref()));
    u.set_onerror(Some(done.unchecked_ref()));
    let _ = window().set_timeout_with_callback_and_timeout_and_arguments_0(&resolve, timeout);
  });
  synth.speak(&u);
  let _ = JsFuture::from(p).await;
}

/// 听题模式状态与动作（字段全是 arena 句柄，可按值传给子组件）。
#[derive(Clone, Copy)]
pub(crate) struct ListenState {
  pub(crate) settings: RwSignal<Settings>,
  pub(crate) questions: RwSignal<Arc<Vec<QuestionItem>>>,
  pub(crate) loading: RwSignal<bool>,
  pub(crate) index: RwSignal<usize>,
  pub(crate) phase: RwSignal<Option<Phase>>,
  /// 浏览器是否提供语音合成（挂载时定一次，不支持时播放键禁用、题面仍可读）。
  pub(crate) supported: bool,
  /// 切题源：写设置并触发重新载题（顺序模式恢复位置，随机模式从第 1 题开始）。
  pub(crate) select_source: Callback<Source>,
  /// 切随机顺序：停止播放并重新载题；随机模式不写位置。
  pub(crate) set_shuffle: Callback<bool>,
  /// 切朗读解析：只写设置，不打断当前题（下一题生效）。
  pub(crate) set_explain: Callback<bool>,
  /// 改语速：只写设置，不打断当前题（下一题生效）。
  pub(crate) set_rate: Callback<f32>,
  /// 改思考时间：只写设置，不打断当前题（下一题生效）。
  pub(crate) set_think: Callback<u32>,
  /// 上一题（首尾夹住，播放中从新题开头重播）。
  pub(crate) previous: Callback<()>,
  /// 下一题（首尾夹住，播放中从新题开头重播）。
  pub(crate) next: Callback<()>,
  /// 开始听题 / 暂停。
  pub(crate) toggle: Callback<()>,
}

impl ListenState {
  /// 建好听题状态并挂上「题源 / 随机变化 → 重新载题」的副作用与离页取消朗读。
  pub(crate) fn new() -> Self {
    let settings = RwSignal::new(storage::get_json::<Settings>(KEY).unwrap_or_default());
    let questions = RwSignal::new(Arc::new(Vec::<QuestionItem>::new()));
    let loading = RwSignal::new(true);
    let index = RwSignal::new(0usize);
    let phase = RwSignal::new(None::<Phase>);
    let generation = StoredValue::new(0u32);
    let supported = synth().is_some();

    let save = move || settings.with_untracked(|s| storage::set_json(KEY, s));

    let stop = move || {
      generation.update_value(|g| *g = g.wrapping_add(1));
      if let Some(s) = synth() {
        s.cancel();
      }
      phase.set(None);
    };

    // 只在来源或顺序变化时重新加载题目（记录播放位置也会改 settings）
    let selection = Memo::new(move |_| settings.with(|s| (s.source, s.shuffle)));
    // 载题的代际号：快速切换来源时，先发出的请求可能后回来。没有它，旧的题库会覆盖新的，
    // 并把播放位置改成旧来源的位置。
    let load_gen = RwSignal::new(0u32);
    Effect::new(move |_| {
      let (source, shuffle) = selection.get();
      stop();
      let seq = load_gen.get_untracked().wrapping_add(1);
      load_gen.set(seq);
      loading.set(true);
      // 播放位置在 `await` 之前读：卸载之后信号已释放，读它会 panic。
      let start = if shuffle {
        0
      } else {
        settings.with_untracked(|s| s.positions.get(&source).copied().unwrap_or(0))
      };
      spawn_local(async move {
        let mut qs = load_source(source).await;
        if shuffle {
          let mut rng = random;
          qs = shuffled(&qs, &mut rng);
        }
        // 期间又换了来源、或页面已经卸载：这次结果作废（`try_*` 同时兜住已释放的信号）。
        if load_gen.try_get_untracked() != Some(seq) {
          return;
        }
        let _ = index.try_set(start.min(qs.len().saturating_sub(1)));
        let _ = questions.try_set(Arc::new(qs));
        let _ = loading.try_set(false);
      });
    });

    let remember = move |i: usize| {
      settings.update(|s| {
        if !s.shuffle {
          s.positions.insert(s.source, i);
        }
      });
      save();
    };

    let play = move || {
      generation.update_value(|g| *g = g.wrapping_add(1));
      let my = generation.get_value();
      if let Some(s) = synth() {
        s.cancel();
      }
      spawn_local(async move {
        loop {
          let alive = || generation.try_get_value() == Some(my);
          let i = index.get_untracked();
          let Some(q) = questions.with_untracked(|qs| qs.get(i).cloned()) else {
            break;
          };
          remember(i);
          let (rate, think, explain) =
            settings.with_untracked(|s| (s.rate, s.think_secs, s.explain));
          for step in script(&q, i + 1, think, explain) {
            if !alive() {
              return;
            }
            phase.set(Some(step.phase()));
            match step {
              Step::Say(_, text) => say(&text, rate).await,
              Step::Pause(_, ms) => sleep(ms).await,
            }
          }
          if !alive() {
            return;
          }
          let total = questions.with_untracked(|qs| qs.len());
          if i + 1 >= total {
            break;
          }
          index.set(i + 1);
        }
        if generation.try_get_value() == Some(my) {
          phase.set(None);
        }
      });
    };

    let go = move |delta: isize| {
      let total = questions.with_untracked(|qs| qs.len());
      if total == 0 {
        return;
      }
      let playing = phase.get_untracked().is_some();
      let next = index
        .get_untracked()
        .saturating_add_signed(delta)
        .min(total - 1);
      index.set(next);
      remember(next);
      if playing {
        play();
      }
    };

    let toggle = move || {
      if phase.get_untracked().is_some() {
        stop();
      } else {
        play();
      }
    };

    on_cleanup(move || {
      if let Some(s) = synth() {
        s.cancel();
      }
    });

    let select_source = Callback::new(move |source: Source| {
      settings.update(|s| s.source = source);
      save();
    });
    let set_shuffle = Callback::new(move |on: bool| {
      settings.update(|s| s.shuffle = on);
      save();
    });
    // 这三项要通知订阅者：开关 / 下拉与阶段轨 04 步都读同一份设置。
    // 它们不在 `selection` 里，不会触发重新载题。
    let set_explain = Callback::new(move |on: bool| {
      settings.update(|s| s.explain = on);
      save();
    });
    let set_rate = Callback::new(move |rate: f32| {
      settings.update(|s| s.rate = rate);
      save();
    });
    let set_think = Callback::new(move |secs: u32| {
      settings.update(|s| s.think_secs = secs);
      save();
    });
    let previous = Callback::new(move |()| go(-1));
    let next = Callback::new(move |()| go(1));
    let toggle = Callback::new(move |()| toggle());

    Self {
      settings,
      questions,
      loading,
      index,
      phase,
      supported,
      select_source,
      set_shuffle,
      set_explain,
      set_rate,
      set_think,
      previous,
      next,
      toggle,
    }
  }
}
