//! 弱信号一组：组名 / 英文 / 组注 / 条数 + 响应式卡片网格。

use ham_web_core::digital_comms::WeakGroup;
use leptos::prelude::*;

use super::weak_card::WeakCard;
use super::{CountKind, WEAK_GROUP_META, count_text};
use crate::i18n::t;

#[component]
pub(super) fn WeakGroupBlock(index: usize) -> impl IntoView {
  let group = WeakGroup::ALL[index];
  let meta = &WEAK_GROUP_META[index];
  let count = group.rows().len();
  let cards = group
    .rows()
    .iter()
    .map(|&row| view! { <WeakCard index=row /> })
    .collect_view();

  view! {
    <section
      class="md-dcm-weak-group"
      data-group=group.as_str()
      aria-label=move || t(meta.name_key)
    >
      <header class="md-dcm-weak-group-head">
        <span class="md-dcm-weak-group-name">{move || t(meta.name_key)}</span>
        <span class="md-dcm-weak-group-en md-mono">{meta.en}</span>
        <span class="md-dcm-weak-group-note">{move || t(meta.note_key)}</span>
        <span class="md-dcm-weak-group-count md-mono">
          {move || count_text(CountKind::Protocol, count)}
        </span>
      </header>
      <div class="md-dcm-weak-grid" data-group=group.as_str()>
        {cards}
      </div>
    </section>
  }
}
