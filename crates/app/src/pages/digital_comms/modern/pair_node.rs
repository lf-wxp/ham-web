//! 概念节点卡：派生角色标签 + 双语术语 + 说明原文。
//!
//! 术语与说明来自 `DIGITAL_CONCEPTS[index]`（经知识库词典逐字照录），
//! 角色标签是呈现派生（单位 / 换算 / 质量 / 映射 / 误差 / 上限）。

use ham_web_core::digital_comms::DIGITAL_CONCEPTS;
use leptos::prelude::*;

use super::CONCEPT_ROLE_KEYS;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernTermName;

#[component]
pub(super) fn PairNode(index: usize) -> impl IntoView {
  let (term, text) = DIGITAL_CONCEPTS[index];
  let role_key = CONCEPT_ROLE_KEYS[index];

  view! {
    <div class="md-dcm-pair-node">
      <span class="md-dcm-node-role">{move || t(role_key)}</span>
      <h3 class="md-dcm-term">
        <ModernTermName term=term />
      </h3>
      <p class="md-dcm-node-text">{move || kt_tracked(text)}</p>
    </div>
  }
}
