//! 母线一站：站号 + 术语 + 原句 + 右侧示意图形。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；站号 / 色相 / 图形键来自
//! `SUPPLY_CONCEPT_META`（与 `SUPPLY_CONCEPTS` 源顺序一一对应）。

use ham_web_core::power_supply::{SUPPLY_CONCEPT_META, SUPPLY_CONCEPTS};
use leptos::prelude::*;

use super::fig::PwsFig;
use crate::data::kt_tracked;

#[component]
pub(super) fn PwsStation(index: usize) -> impl IntoView {
  let (name, text) = SUPPLY_CONCEPTS[index];
  let meta = SUPPLY_CONCEPT_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let fig = meta.fig;

  view! {
    <li class="md-pws-station" data-tone=tone data-fig=fig>
      <span class="md-pws-station-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-pws-station-body">
        <b class="md-pws-station-name">{move || kt_tracked(name)}</b>
        <p class="md-pws-station-text">{move || kt_tracked(text)}</p>
      </div>
      <div class="md-pws-station-fig"><PwsFig kind=fig /></div>
    </li>
  }
}
