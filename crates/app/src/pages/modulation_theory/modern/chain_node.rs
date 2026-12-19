//! 调制链节点卡：角色标签 + 术语 + 说明原文。
//!
//! 术语与说明来自 `ham_web_core::modulation_theory::MOD_CONCEPTS[index]`，
//! 角色标签是呈现派生（输入 / 动作 / 输出）；`data-tone` 决定左轨颜色。

use ham_web_core::modulation_theory::MOD_CONCEPTS;
use leptos::prelude::*;

use super::CONCEPT_ROLES;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernTermName;

#[component]
pub(super) fn ChainNode(index: usize) -> impl IntoView {
  let (term, text) = MOD_CONCEPTS[index];
  let role = CONCEPT_ROLES[index];

  view! {
    <article class="md-mdt-node" data-tone=role.tone data-key=role.key>
      <span class="md-mdt-node-role">{move || t(role.role_key)}</span>
      <h3 class="md-mdt-node-term">
        <ModernTermName term=term />
      </h3>
      <p class="md-mdt-node-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
