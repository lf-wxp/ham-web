//! 猎取进度 20 格（分段进度条）：按已通联条数点亮前 N 格，与设计板 `F.progress` 一致，
//! 不做实体逐格映射。
//!
//! 纯装饰呈现（`aria-hidden`，只在本组件根上挂一次），文字计数「已通联 x / 20」在格子上方
//! 承担语义；格子本体复用共享 `.md-bar-cell` 外观，容器只把列数改成实体条数并加高一档。

use leptos::prelude::*;

#[component]
pub(super) fn RareProgressCells(#[prop(into)] done: Signal<usize>, total: usize) -> impl IntoView {
  view! {
    <div class="md-rare-progress-cells" aria-hidden="true">
      {(0..total)
        .map(|i| {
          let state = move || if i < done.get() { "done" } else { "" };
          view! { <i class="md-bar-cell" data-state=state></i> }
        })
        .collect_view()}
    </div>
  }
}
