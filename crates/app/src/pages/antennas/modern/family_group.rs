//! 型式册里的一个族：族号 / 族名 / 英文小标 / 条数与族级增益跨度 + 族说明 + 卡片网格。

use ham_web_core::antennas::{ANTENNA_FAMILIES, antenna_by_abbr};
use leptos::prelude::*;

use super::antenna_card::AnCard;
use super::{FAMILY_META, family_meta_text};
use crate::i18n::t;

#[component]
pub(super) fn FamilyGroup(index: usize, active: RwSignal<Option<&'static str>>) -> impl IntoView {
  let Some(family) = ANTENNA_FAMILIES.get(index) else {
    return ().into_any();
  };
  let Some(&(name_key, _, en_key, note_key)) = FAMILY_META.get(index) else {
    return ().into_any();
  };
  let type_count = family.abbrs.len();
  let cards = family
    .abbrs
    .iter()
    .filter_map(|abbr| antenna_by_abbr(abbr))
    .map(|entry| {
      view! { <AnCard entry=entry family=family.key active=active /> }
    })
    .collect_view();
  let no = format!("F{}", index + 1);
  let title_id = format!("md-an-fam-{}-title", family.key);
  let labelled_by = title_id.clone();

  view! {
    <section class="md-an-family" data-fam=family.key aria-labelledby=labelled_by>
      <div class="md-an-fhead">
        <span class="md-an-fno md-mono">{no}</span>
        <h3 id=title_id class="md-an-fname">{move || t(name_key)}</h3>
        <span class="md-an-fen md-mono">{move || t(en_key)}</span>
        <span class="md-an-fmeta">
          <b>{type_count}</b>
          {" "}
          {move || family_meta_text(index)}
        </span>
      </div>
      <p class="md-an-fnote">{move || t(note_key)}</p>
      <div class="md-an-grid">{cards}</div>
    </section>
  }
  .into_any()
}
