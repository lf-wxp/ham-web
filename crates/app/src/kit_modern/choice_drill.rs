//! 单选判读的共享状态与焦点编排（现代风：呼号前缀 / 字母解释法 / RST / 波段换算）。
//!
//! 各页共用同一套「抽题 → 作答 → 计数 → 下一题」状态机与焦点顺序：答后下一帧把焦点
//! 移到「下一题」，换题后下一帧把焦点交给调用方指定的目标（前缀页回分区号瓦片，
//! 字母解释法回播放键）。题面、选项与判定文案仍由各页自己渲染。

use core::marker::PhantomData;

use leptos::html;
use leptos::prelude::*;

/// 一次作答结果：选中的选项与是否答对。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ChoiceOutcome<C> {
  /// 用户选中的选项（前缀页是选项下标，字母解释法是选项字母）。
  pub chosen: C,
  /// 是否答对。
  pub ok: bool,
}

/// 单选判读状态：题目 / 作答 / 正确错误计数 / 「下一题」按钮引用。
pub struct ChoiceDrill<Q, C>
where
  Q: Clone + Send + Sync + 'static,
  C: Copy + Send + Sync + 'static,
{
  /// 当前题目；`None` 表示题池暂不可用（当前静态题池恒非空）。
  pub question: RwSignal<Option<Q>>,
  /// 本题作答；`None` 表示尚未作答。
  pub outcome: RwSignal<Option<ChoiceOutcome<C>>>,
  /// 本轮答对计数（只在内存）。
  pub correct: RwSignal<usize>,
  /// 本轮答错计数（只在内存）。
  pub wrong: RwSignal<usize>,
  /// 「下一题」按钮引用：答后焦点落点。
  pub next_ref: NodeRef<html::Button>,
  _marker: PhantomData<fn() -> (Q, C)>,
}

impl<Q, C> Clone for ChoiceDrill<Q, C>
where
  Q: Clone + Send + Sync + 'static,
  C: Copy + Send + Sync + 'static,
{
  fn clone(&self) -> Self {
    *self
  }
}

impl<Q, C> Copy for ChoiceDrill<Q, C>
where
  Q: Clone + Send + Sync + 'static,
  C: Copy + Send + Sync + 'static,
{
}

impl<Q, C> ChoiceDrill<Q, C>
where
  Q: Clone + Send + Sync + 'static,
  C: Copy + Send + Sync + 'static,
{
  /// 在当前响应式作用域创建一轮判读；`initial` 由调用方用各自题池抽出。
  #[must_use]
  pub fn new(initial: Option<Q>) -> Self {
    Self {
      question: RwSignal::new(initial),
      outcome: RwSignal::new(None),
      correct: RwSignal::new(0),
      wrong: RwSignal::new(0),
      next_ref: NodeRef::new(),
      _marker: PhantomData,
    }
  }

  /// 记一次作答：只认第一次；更新计数、写入结果，并在下一帧把焦点移到「下一题」。
  pub fn answer(&self, chosen: C, ok: bool) {
    if self.outcome.get_untracked().is_some() {
      return;
    }
    if ok {
      let _ = self.correct.try_update(|n| *n += 1);
    } else {
      let _ = self.wrong.try_update(|n| *n += 1);
    }
    let _ = self.outcome.try_set(Some(ChoiceOutcome { chosen, ok }));
    // 答后选项重建并全部禁用，焦点会掉回 `body`：下一帧移到「下一题」，键盘可直接继续。
    let next_ref = self.next_ref;
    request_animation_frame(move || {
      if let Some(btn) = next_ref.get_untracked() {
        let _ = btn.focus();
      }
    });
  }

  /// 抽到新题才清空作答并移交焦点；失败时保留原判定，避免同一题重复计分。
  pub fn advance(&self, next: impl FnOnce() -> Option<Q>, focus_after: impl FnOnce() + 'static) {
    let Some(fresh) = next() else {
      return;
    };
    let _ = self.question.try_set(Some(fresh));
    let _ = self.outcome.try_set(None);
    request_animation_frame(focus_after);
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn failed_draw_keeps_the_answer_locked() {
    let owner = Owner::new();
    owner.with(|| {
      let drill = ChoiceDrill::new(Some(3));
      let picked = ChoiceOutcome {
        chosen: 3,
        ok: true,
      };
      drill.outcome.set(Some(picked));
      drill.correct.set(1);
      drill.advance(|| None, || panic!("抽题失败不应转移焦点"));
      drill.answer(3, true);
      assert_eq!(drill.question.get_untracked(), Some(3));
      assert_eq!(drill.outcome.get_untracked(), Some(picked));
      assert_eq!(drill.correct.get_untracked(), 1);
    });
  }
}
