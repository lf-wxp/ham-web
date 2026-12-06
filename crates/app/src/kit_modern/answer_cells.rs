//! 现代风答题卡网格：设计板 `F.answerGrid` 的方格矩阵。
//!
//! 抽屉（`ModernAnswerCard`）与考试页右栏（`ModernExamInspector`）画的是同一组格子：
//! 取数一律走 `AnswerCardModel`（判定在 core 的 `answer_card`，有单测），这里只负责
//! 把「已答 / 当前 / 标记 / 对错 / 锁定」换成磁贴样式与无障碍名。
//!
//! 单个组件而不是两处各写一份：格子数、题号、角标与 `aria-label` 是 e2e 的定位契约，
//! 两处一旦分叉，测试会在其中一个表面上空洞通过。

use leptos::prelude::*;

use crate::components::exam::{AnswerCardModel, cell_label};
use crate::i18n::tf;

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
        let mut class = String::from("md-cell");
        if cell.answered {
          class.push_str(" md-cell-answered");
        }
        if cell.current {
          class.push_str(" md-cell-current");
        }
        if cell.flagged {
          class.push_str(" md-cell-flagged");
        }
        match cell.verdict {
          Some(true) => class.push_str(" md-cell-right"),
          Some(false) => class.push_str(" md-cell-wrong"),
          None => {}
        }
        if locked {
          class.push_str(" md-cell-locked");
        }
        view! {
          <button
            type="button"
            class=class
            aria-current=if cell.current { "true" } else { "false" }
            // 名字里带上已答 / 标记 / 对错：对错在格子上只有颜色，读屏全靠这个名字。
            aria-label=cell_label(
              tf("exam.question-number", &[&cell.number().to_string()]),
              cell.answered,
              cell.flagged,
              cell.verdict,
            )
            disabled=locked
            on:click=move |_| on_jump.run(index)
          >
            <span class="md-cell-no">{cell.number()}</span>
            // 角标是装饰：状态已写进按钮的名字，`!` 不能再混进可见文本。
            {cell.flagged.then(|| view! { <span class="md-cell-flag" aria-hidden="true"></span> })}
          </button>
        }
      })
      .collect_view()
  };

  view! { <div class="md-cell-grid">{grid}</div> }
}
