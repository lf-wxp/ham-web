//! 一个概念积木：序号 + 角色标签 + 英文缩写 + 名称与说明。
//!
//! 名称与说明来自 `GNU_RADIO_CONCEPTS[index]`（经知识库词典）；角色、英文缩写与
//! 身份色来自 `GNU_CONCEPT_META[index]`（呈现派生）。名称挂 `aria-labelledby`
//! 作为 `article` 的无障碍名。

use ham_web_core::gnuradio::{GNU_CONCEPT_META, GNU_RADIO_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn BlockCard(index: usize) -> impl IntoView {
  let (name, desc) = GNU_RADIO_CONCEPTS[index];
  let meta = &GNU_CONCEPT_META[index];
  let role = meta.role;
  let no = format_ordinal(index);
  let label_id = format!("md-gnu-block-{}", index + 1);

  view! {
    <article class="md-gnu-block" data-tone=meta.tone.as_str() aria-labelledby=label_id.clone()>
      <header class="md-gnu-block-head">
        <span class="md-gnu-block-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-gnu-block-role">{move || kt_tracked(role)}</span>
        <span class="md-gnu-block-en md-mono">{meta.en}</span>
      </header>
      <h3 class="md-gnu-block-name" id=label_id.clone()>{move || kt_tracked(name)}</h3>
      <p class="md-gnu-block-text">{move || kt_tracked(desc)}</p>
    </article>
  }
}
