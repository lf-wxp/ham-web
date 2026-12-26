//! 闪卡刷题页面状态：两套皮肤共用同一份会话状态与动作。
//!
//! 只有 `current` / `known` / `unknown` / `skipped` / `finished` / `loading` 与题库
//! 列表；翻面、自评、跳过、切题库、再来一轮都走这里，现代风与像素风不各写一套。

use ham_web_core::exam::shuffled;
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data;
use crate::util::random;

/// 闪卡会话状态与动作（字段全是 arena 句柄，可按值传给子组件）。
#[derive(Clone, Copy)]
pub(crate) struct FlashState {
  pub(crate) bank: RwSignal<Bank>,
  pub(crate) questions: RwSignal<Vec<QuestionItem>>,
  pub(crate) current: RwSignal<usize>,
  pub(crate) revealed: RwSignal<bool>,
  pub(crate) known: RwSignal<usize>,
  pub(crate) unknown: RwSignal<usize>,
  pub(crate) skipped: RwSignal<usize>,
  pub(crate) loading: RwSignal<bool>,
  pub(crate) finished: RwSignal<bool>,
  /// 重新取整库、洗牌并清空本轮计数（再来一轮 / 首次进入）。
  pub(crate) reload: Callback<()>,
  /// 切题库：换题库后重新加载并清零本轮。
  pub(crate) switch_bank: Callback<Bank>,
  /// 揭晓当前题的答案与解析。
  pub(crate) reveal: Callback<()>,
  /// 自评「会 / 不会」并前进到下一题（写本地统计与错题本）。
  pub(crate) mark: Callback<bool>,
  /// 跳过当前题（只计本轮跳过，不写统计）。
  pub(crate) skip: Callback<()>,
}

impl FlashState {
  /// 建好会话状态并立即加载 A 类题库。
  pub(crate) fn new() -> Self {
    let bank = RwSignal::new(Bank::A);
    let questions = RwSignal::new(Vec::<QuestionItem>::new());
    let current = RwSignal::new(0usize);
    let revealed = RwSignal::new(false);
    let known = RwSignal::new(0usize);
    let unknown = RwSignal::new(0usize);
    let skipped = RwSignal::new(0usize);
    let loading = RwSignal::new(true);
    let finished = RwSignal::new(false);
    // 代次：每次加载递增，丢弃过期请求的结果，避免快速切题库时旧数据覆盖新数据。
    let generation = StoredValue::new(0u32);

    let reload = Callback::new(move |()| {
      loading.set(true);
      finished.set(false);
      current.set(0);
      revealed.set(false);
      known.set(0);
      unknown.set(0);
      skipped.set(0);
      // 旧题库立即作废：加载失败 / 空题库时界面落到空态，不残留上一个题库的题。
      questions.set(Vec::new());
      generation.update_value(|g| *g += 1);
      let seq = generation.get_value();
      spawn_local(async move {
        let b = bank.get_untracked();
        let result = data::load_bank(None, b, false).await;
        if generation.try_get_value() != Some(seq) {
          return;
        }
        if let Ok(qs) = result {
          let qs = shuffled(&qs, &mut random);
          questions.set(qs);
          crate::study::note_question_start();
        }
        loading.set(false);
      });
    });

    let advance = Callback::new(move |()| {
      let total = questions.with_untracked(Vec::len);
      if current.get_untracked() + 1 < total {
        current.update(|c| *c += 1);
        revealed.set(false);
        crate::study::note_question_start();
      } else {
        finished.set(true);
      }
    });

    let reveal = Callback::new(move |()| revealed.set(true));
    let mark = Callback::new(move |ok: bool| {
      if let Some(q) = questions.with_untracked(|qs| qs.get(current.get_untracked()).cloned()) {
        crate::study::record_self_assess(&q, ok);
      }
      if ok {
        known.update(|c| *c += 1);
      } else {
        unknown.update(|c| *c += 1);
      }
      advance.run(());
    });
    let skip = Callback::new(move |()| {
      skipped.update(|c| *c += 1);
      advance.run(());
    });
    let switch_bank = Callback::new(move |b: Bank| {
      bank.set(b);
      reload.run(());
    });

    let state = Self {
      bank,
      questions,
      current,
      revealed,
      known,
      unknown,
      skipped,
      loading,
      finished,
      reload,
      switch_bank,
      reveal,
      mark,
      skip,
    };
    reload.run(());
    state
  }
}
