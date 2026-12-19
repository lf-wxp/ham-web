//! 一条族带：族头（标题 / 英文 / 派生规则 / 模式数与序号区间）+ 该族模式行。
//!
//! 族只是呈现分组：行顺序沿用模式表原顺序，序号是全局 01–19；
//! `<section aria-label>` 与族头 h3、模式名 h4 是语义来源。

use ham_web_core::modes::{ModeFamily, family_rows};
use leptos::prelude::*;

use super::mode_row::ModeRow;
use super::{family_en, family_id, family_label_key, family_meta_text, family_rule_key};
use crate::i18n::t;

#[component]
pub(super) fn FamilySection(family: ModeFamily) -> impl IntoView {
  let rows = family_rows(family);
  let len = rows.len();
  let first = rows.first().map(|&(index, _)| index);
  let last = rows.last().map(|&(index, _)| index);
  let id = family_id(family);
  let title_key = family_label_key(family);
  let rule_key = family_rule_key(family);
  let en = family_en(family);

  view! {
    <section
      class="md-dm-family"
      data-family=id
      aria-label=Signal::derive(move || t(title_key))
    >
      <header class="md-dm-family-head">
        <h3 class="md-dm-family-title">{move || t(title_key)}</h3>
        <span class="md-dm-family-en md-mono">{en}</span>
        <span class="md-dm-family-rule">{move || t(rule_key)}</span>
        <span class="md-dm-family-count md-mono">
          {move || family_meta_text(len, first, last)}
        </span>
      </header>
      {rows
        .into_iter()
        .map(|(index, mode)| view! { <ModeRow index=index mode=mode /> })
        .collect_view()}
    </section>
  }
}
