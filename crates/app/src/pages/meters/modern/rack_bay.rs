//! 仪表台的一族：族签（字母 / 族名 / 台数）+ 族内槽位。
//!
//! 三族只按「测量对象」列归，组内照 `METERS` 行序；族名映射到界面词条。

use ham_web_core::meters::{METER_FAMILIES, meter_family_indices};
use leptos::prelude::*;

use super::labels::{bay_count_text, family_name_key};
use super::rack_slot::MtrRackSlot;
use crate::i18n::t;

#[component]
pub(super) fn MtrRackBay(family_index: usize) -> impl IntoView {
  let family = METER_FAMILIES[family_index];
  let key = family.key;
  let letter = family.letter;
  let tone = family.tone;
  let name_key = family_name_key(key);
  let units = meter_family_indices(key);
  let count = units.len();
  let slots = units
    .into_iter()
    .map(|unit| view! { <MtrRackSlot unit=unit /> })
    .collect_view();

  view! {
    <div class="md-mtr-rack-bay" data-tone=tone>
      <div class="md-mtr-rack-tag">
        <b class="md-mono" aria-hidden="true">{letter}</b>
        <span>{move || t(name_key)}</span>
        <i class="md-mono">{move || bay_count_text(count)}</i>
      </div>
      <div class="md-mtr-rack-slots">{slots}</div>
    </div>
  }
}
