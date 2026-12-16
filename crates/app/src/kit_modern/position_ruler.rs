//! 位置尺：一排等宽刻度里亮起当前格，右侧标出 `当前 / 总数`。
//!
//! 设计板 `.s9-tb-pos` / `.s9-tb-ruler` 的通用落地。它在工具页工位栏里补足底部空白、
//! 让「第几台」可读；任何「N 个步骤 / 工位里的当前位置」也可以直接复用它。
//! 刻度只是位置提示，整排 `aria-hidden`，读屏从右侧的 `当前 / 总数` 文本获得同一信息。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 位置尺。
#[component]
pub fn ModernPositionRuler(
  /// 尺子左上角的小标签（如 `DECK POSITION`）。
  #[prop(into)]
  label: TextValue,
  /// 刻度总数（至少按 1 处理）。
  total: usize,
  /// 当前亮起的刻度（1 基，越界会收拢到 `1..=total`）。
  current: usize,
) -> impl IntoView {
  let total = total.max(1);
  let current = current.clamp(1, total);
  view! {
    <div class="md-ruler">
      <div class="md-ruler-head">
        <span class="md-ruler-label">{move || label.get()}</span>
        <span class="md-ruler-pos">{format!("{current:02} / {total}")}</span>
      </div>
      <div class="md-ruler-track" aria-hidden="true">
        {(1..=total)
          .map(|tick| {
            view! {
              <i class="md-ruler-tick" data-on=(tick == current).then_some("true")></i>
            }
          })
          .collect_view()}
      </div>
    </div>
  }
}
