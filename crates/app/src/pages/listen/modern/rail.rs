//! 四段阶段轨（接收机右列）：题目 → 思考 → 答案 → 解析。
//!
//! 轨道是状态图元，不是控件：不可点、不进 Tab 链、不承担「跳到某一步」。
//! 状态由 `ham_web_core::listen::rail_states` 从 `phase` 与「朗读解析」开关派生。

use leptos::prelude::*;

use super::ListenState;
use super::labels::STEP_COUNT;
use super::step::ListenStep;
use crate::i18n::t;

#[component]
pub(super) fn ListenRail(state: ListenState) -> impl IntoView {
  view! {
    <div class="md-listen-rail" role="list" aria-label=move || t("exam.listen-rail-aria")>
      {(0..STEP_COUNT)
        .map(|index| view! { <ListenStep state=state index=index /> })
        .collect_view()}
    </div>
  }
}
