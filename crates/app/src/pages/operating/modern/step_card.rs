//! 一张通联流程阶段卡（四拍之一）：编号 / 英文动作标签 / 步骤名 / 说明，
//! 第 1 条把英文 CQ 句单独放进发信屏（TX）。
//!
//! 步骤名与说明经 `kt_tracked` 走知识库词典；编号、英文标签、色相与是否用发信屏
//! 来自 `OP_STEP_META`。卡片不是按钮：没有 hover 位移、没有详情入口或进度。

use ham_web_core::operating::{CONTACT_STEPS, OP_STEP_META};
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn OpStepCard(index: usize) -> impl IntoView {
  let (name, text) = CONTACT_STEPS[index];
  let meta = OP_STEP_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let en = meta.en;
  let body = if meta.tx {
    view! {
      <div class="md-op-tx">
        <span class="md-op-tx-label md-mono">"TX"</span>
        <p class="md-op-tx-text md-mono">{move || kt_tracked(text)}</p>
      </div>
    }
    .into_any()
  } else {
    view! { <p class="md-op-step-text">{move || kt_tracked(text)}</p> }.into_any()
  };

  view! {
    <li class="md-op-step" data-tone=tone data-no=no>
      <div class="md-op-step-top">
        <span class="md-op-step-no md-mono" aria-hidden="true">
          {no}
        </span>
        <span class="md-op-step-en md-mono">{en}</span>
      </div>
      <b class="md-op-step-name">{move || kt_tracked(name)}</b>
      {body}
    </li>
  }
}
