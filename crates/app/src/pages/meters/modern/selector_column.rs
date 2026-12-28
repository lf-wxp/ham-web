//! 选表盘的一列：族头（字母 / 族名 / 项数）+ 本族「量 → 表」行。
//!
//! 每行：量 → 仪表短名；箭头是装饰（`aria-hidden`），仪表名与行色相取自同一行仪表。
//! 驻波比（驻波表）与驻波（天线分析仪）按原文分列，不合并同义词。

use ham_web_core::meters::{METER_FAMILIES, METER_META, meter_family_quantities};
use leptos::prelude::*;

use super::labels::{column_count_text, family_name_key, short_label, target_labels};
use crate::i18n::t;

#[component]
pub(super) fn MtrSelectorColumn(family_index: usize) -> impl IntoView {
  let family = METER_FAMILIES[family_index];
  let key = family.key;
  let letter = family.letter;
  let tone = family.tone;
  let name_key = family_name_key(key);
  let items = meter_family_quantities(key);
  let count = items.len();
  let rows = items
    .into_iter()
    .map(|quantity| {
      let unit = quantity.unit;
      let target = quantity.target;
      let unit_tone = METER_META[unit].tone;
      let labels = Memo::new(move |_| target_labels(unit));
      view! {
        <li class="md-mtr-q" data-tone=unit_tone>
          <span class="md-mtr-q-name">
            {move || labels.with(|all| all.get(target).cloned().unwrap_or_default())}
          </span>
          <span class="md-mtr-q-arrow" aria-hidden="true">"→"</span>
          <span class="md-mtr-q-unit">{move || short_label(unit)}</span>
        </li>
      }
    })
    .collect_view();

  view! {
    <section class="md-mtr-sel-col" data-tone=tone>
      <div class="md-mtr-sel-head">
        <span class="md-mtr-sel-letter md-mono" aria-hidden="true">{letter}</span>
        <b>{move || t(name_key)}</b>
        <span class="md-mtr-sel-count md-mono">{move || column_count_text(count)}</span>
      </div>
      <ul class="md-mtr-sel-list">{rows}</ul>
    </section>
  }
}
