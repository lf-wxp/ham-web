//! 阶段轨的一步：序号 + 短名词 + 英文 / 秒数 meta，当前步 6px 方点，完成步 ✓。
//!
//! 四种状态（done / now / next / off）由 `data-state` 表达，读屏另有 `sr-only` 状态词；
//! 关闭的解析步（04）用虚线边框 + `OFF`，不算当前步。

use ham_web_core::listen::{StepState, rail_states};
use leptos::prelude::*;

use super::ListenState;
use super::labels::{step_meta, step_name, step_state_text};
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn ListenStep(state: ListenState, index: usize) -> impl IntoView {
  let current = move || {
    let states = rail_states(state.phase.get(), state.settings.with(|s| s.explain));
    states.get(index).copied().unwrap_or(StepState::Next)
  };
  view! {
    <div
      class="md-listen-step"
      role="listitem"
      data-state=move || match current() {
        StepState::Off => StepState::Next.slug(),
        state => state.slug(),
      }
      data-off=move || (current() == StepState::Off).then_some("1")
      aria-current=move || (current() == StepState::Now).then_some("step")
    >
      <span class="md-listen-step-top">
        <span class="md-listen-step-no" aria-hidden="true">
          {format!("{:02}", index + 1)}
        </span>
        <span class="md-listen-step-mark" aria-hidden="true">
          {move || match current() {
            StepState::Done => {
              view! { <ModernIcon kind=MIcon::Check class="md-listen-check" /> }.into_any()
            }
            StepState::Now => view! { <span class="md-listen-now-mark"></span> }.into_any(),
            StepState::Next | StepState::Off => ().into_any(),
          }}
        </span>
      </span>
      <span class="md-listen-step-name">{move || step_name(index)}</span>
      <span class="md-listen-step-meta">
        {move || {
          let settings = state.settings.with(|s| (s.think_secs, s.explain));
          step_meta(index, settings.0, settings.1)
        }}
      </span>
      <span class="sr-only">{move || step_state_text(current())}</span>
    </div>
  }
}
