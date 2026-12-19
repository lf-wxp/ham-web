//! 调制链的尺度卡（调制指数 m / β）：通栏一行，角色标签 + 术语 + 说明原文。
//!
//! 不画具体数值条：原文只给出「调幅系数 m / β = Δf / fm」的符号定义；尺度卡
//! 沿用概念原文的「尺度」角色，与输入 / 动作 / 输出形成完整链路。

use ham_web_core::modulation_theory::MOD_CONCEPTS;
use leptos::prelude::*;

use super::{CONCEPT_DEPTH, CONCEPT_ROLES};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernTermName;

#[component]
pub(super) fn DepthCard() -> impl IntoView {
  let (term, text) = MOD_CONCEPTS[CONCEPT_DEPTH];
  let role = CONCEPT_ROLES[CONCEPT_DEPTH];

  view! {
    <div class="md-mdt-depth-card">
      <div class="md-mdt-depth-card-head">
        <span class="md-mdt-node-role" data-tone=role.tone>
          {move || t(role.role_key)}
        </span>
        <h3 class="md-mdt-node-term">
          <ModernTermName term=term />
        </h3>
      </div>
      <p class="md-mdt-node-text">{move || kt_tracked(text)}</p>
    </div>
  }
}
