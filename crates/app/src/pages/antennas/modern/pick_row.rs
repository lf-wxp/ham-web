//! 02 用途索引的一行：问题 + 一句注 + 一组型式跳转按钮。

use ham_web_core::antennas::{ANTENNA_PICKS, antenna_by_abbr};
use leptos::prelude::*;

use super::PICK_META;
use super::pick_button::PickButton;
use crate::i18n::t;

#[component]
pub(super) fn PickRow(index: usize, jump: Callback<&'static str>) -> impl IntoView {
  let Some(items) = ANTENNA_PICKS.get(index) else {
    return ().into_any();
  };
  let Some(&(question_key, note_key)) = PICK_META.get(index) else {
    return ().into_any();
  };
  let buttons = items
    .iter()
    .filter_map(|abbr| antenna_by_abbr(abbr))
    .map(|entry| view! { <PickButton entry=entry jump=jump /> })
    .collect_view();

  view! {
    <div class="md-an-pickrow">
      <div class="md-an-pickq">
        <h3>{move || t(question_key)}</h3>
        <span>{move || t(note_key)}</span>
      </div>
      <div class="md-an-pickchips">{buttons}</div>
    </div>
  }
  .into_any()
}
