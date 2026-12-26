//! 03 模型交接的四步流程：点链接 → 写模板 id → 跳 `/nec` → 取走并清除。

use leptos::prelude::*;

use super::flow_step::AdFlowStep;
use crate::i18n::t;

/// 四步：(序号, 标题键, 小注键)。
const STEPS: [(&str, &str, &str); 4] = [
  ("01", "knowledge.ad-flow-1", "knowledge.ad-flow-1-note"),
  ("02", "knowledge.ad-flow-2", "knowledge.ad-flow-2-note"),
  ("03", "knowledge.ad-flow-3", "knowledge.ad-flow-3-note"),
  ("04", "knowledge.ad-flow-4", "knowledge.ad-flow-4-note"),
];

#[component]
pub(super) fn AdFlow() -> impl IntoView {
  let total = STEPS.len();
  let steps = STEPS
    .iter()
    .enumerate()
    .map(|(index, &(no, title_key, note_key))| {
      view! {
        <AdFlowStep no=no title_key=title_key note_key=note_key last=index + 1 == total />
      }
    })
    .collect_view();

  view! {
    <div class="md-ad-flow" role="list" aria-label=move || t("knowledge.ad-flow-aria")>
      {steps}
    </div>
  }
}
