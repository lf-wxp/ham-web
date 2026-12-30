//! 样板正文的一个组：序号、token、类型（词 / 标点 / 数字组）。
//!
//! `X` 标为标点（行动色边）、`73` 标为数字组（金边）；序号与 token 一并读给读屏。

use ham_web_core::radiogram_knowledge::SAMPLE_TEXT_GROUPS;
use leptos::prelude::*;

use super::labels::group_kind_key;
use crate::i18n::t;

#[component]
pub(super) fn RgGroup(index: usize) -> impl IntoView {
  let group = SAMPLE_TEXT_GROUPS[index];
  let (kind_attr, kind_key) = group_kind_key(index);
  let no = index + 1;

  view! {
    <li class="md-rg-group" data-kind=kind_attr>
      <span class="md-rg-group-no md-mono">{no}</span>
      <span class="md-rg-group-token md-mono">{group.token}</span>
      <span class="md-rg-group-kind">{move || t(kind_key)}</span>
    </li>
  }
}
