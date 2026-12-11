//! 现代风答题卡网格：设计板 `F.answerGrid` 的方格矩阵。
//!
//! 抽屉（`ModernAnswerCard`）与考试页右栏（`ModernExamInspector`）画的是同一组格子：
//! 取数一律走 `AnswerCardModel`（判定在 core 的 `answer_card`，有单测），这里只负责
//! 把「已答 / 当前 / 标记 / 对错 / 锁定」换成磁贴样式与无障碍名。
//!
//! 单格是 [`ModernAnswerCell`]，每日挑战的答题卡也直接用同一格 —— 格子数、题号、
//! 角标与 `aria-label` 是 e2e 的定位契约，两个表面一旦各写一份就会分叉。

use leptos::prelude::*;

use crate::components::exam::AnswerCardModel;

use super::answer_cell::ModernAnswerCell;

/// 方格矩阵。`on_jump` 只回传题号，收尾动作（关抽屉 / 切换视图）由调用方决定。
#[component]
pub fn ModernAnswerCells(
  model: AnswerCardModel,
  on_jump: Callback<usize>,
  /// 机考仿真下不能跳题：格子在视觉与语义上都禁用。
  #[prop(optional, into)]
  jump_locked: Signal<bool>,
) -> impl IntoView {
  let grid = move || {
    let locked = jump_locked.get();
    model
      .cells()
      .into_iter()
      .map(|cell| {
        let index = cell.index;
        view! {
          <ModernAnswerCell
            number=cell.number()
            text=cell.number().to_string()
            answered=cell.answered
            current=cell.current
            flagged=cell.flagged
            verdict=cell.verdict
            locked=locked
            on_pick=Callback::new(move |_| on_jump.run(index))
          />
        }
      })
      .collect_view()
  };

  view! { <div class="md-cell-grid">{grid}</div> }
}
