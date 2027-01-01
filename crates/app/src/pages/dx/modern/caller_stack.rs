//! 呼叫堆：`DX` 台块 + 6 条 `CALL`（第 4 条被点到）+ 图例 + 堆叠示意注。
//!
//! 整块是 `role="img"` 的示意组合，条数与宽度不代表实时呼叫、概率或真实呼号；
//! 不能被点选、排序、刷新或搜索。

use ham_web_core::dx::DX_CALLERS;
use leptos::prelude::*;

use super::labels::{caller_no_text, stack_count_text};
use crate::i18n::t;

#[component]
pub(super) fn DxCallerStack() -> impl IntoView {
  view! {
    <div
      class="md-dx-stack"
      role="img"
      aria-label=move || t("knowledge.dx-stack-aria")
    >
      <div class="md-dx-stack-head">
        <span>{move || t("knowledge.dx-stack-title")}</span>
        <span class="md-mono">{move || stack_count_text()}</span>
      </div>
      <div class="md-dx-stack-dx">
        <span class="md-mono">"DX"</span>
        <b>{move || t("knowledge.dx-split-listen")}</b>
      </div>
      <ol class="md-dx-callers">
        {DX_CALLERS
          .iter()
          .enumerate()
          .map(|(index, caller)| {
            let state = if caller.hit { "hit" } else { "wait" };
            let style = format!("--w: {}%", caller.width);
            view! {
              <li data-state=state>
                <span class="md-mono">{caller_no_text(index)}</span>
                <i style=style></i>
                {caller
                  .hit
                  .then(|| view! { <b>{move || t("knowledge.dx-stack-hit")}</b> })}
              </li>
            }
          })
          .collect_view()}
      </ol>
      <div class="md-dx-stack-legend">
        <span data-key="hit">
          <i></i>
          {move || t("knowledge.dx-stack-legend-hit")}
        </span>
        <span data-key="wait">
          <i></i>
          {move || t("knowledge.dx-stack-legend-wait")}
        </span>
      </div>
      <p class="md-dx-stack-note">{move || t("knowledge.dx-stack-note")}</p>
    </div>
  }
}
