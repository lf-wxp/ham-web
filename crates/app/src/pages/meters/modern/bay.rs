//! 01 台面的一族：族头（字母 / 族名 / 台数 / 英文小标 / 测量对象提示）+ 族内卡片网格。
//!
//! 三族只按「测量对象」列归，组内保持 `METERS` 行序；族名与提示映射到界面词条，
//! 提示由族内「测量对象」词拼成。

use ham_web_core::meters::{METER_FAMILIES, meter_family_indices};
use leptos::prelude::*;

use super::labels::{bay_count_text, family_hint_text, family_name_key};
use super::unit_card::MtrUnitCard;
use crate::i18n::t;

#[component]
pub(super) fn MtrBay(family_index: usize) -> impl IntoView {
  let family = METER_FAMILIES[family_index];
  let key = family.key;
  let letter = family.letter;
  let tone = family.tone;
  let en = family.en;
  let name_key = family_name_key(key);
  let units = meter_family_indices(key);
  let count = units.len();
  let cards = units
    .into_iter()
    .map(|unit| view! { <MtrUnitCard unit=unit /> })
    .collect_view();

  view! {
    <section class="md-mtr-bay" data-tone=tone data-size=count.to_string()>
      <div class="md-mtr-bay-head">
        <div class="md-mtr-bay-id">
          <span class="md-mtr-bay-letter md-mono" aria-hidden="true">{letter}</span>
          <b class="md-mtr-bay-name">{move || t(name_key)}</b>
          <span class="md-mtr-bay-count md-mono">{move || bay_count_text(count)}</span>
        </div>
        <span class="md-mtr-bay-en md-mono">{en}</span>
        <p class="md-mtr-bay-hint">{move || family_hint_text(key)}</p>
      </div>
      <ol class="md-mtr-unit-grid" data-size=count.to_string()>{cards}</ol>
    </section>
  }
}
