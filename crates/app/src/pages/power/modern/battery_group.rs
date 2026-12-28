//! 电池柜的一组：组头（组名 / 英文小标 / 件数）+ 提示行（组提示 + `电压尺 0–4V`）
//! + 该组电池卡网格（组内保持 `BATTERIES` 源顺序）。

use ham_web_core::power::{BatteryGroup, battery_group_indices};
use leptos::prelude::*;

use super::battery_card::PwBatteryCard;
use super::labels::{group_count_text, group_hint_key, group_name_key};
use crate::i18n::t;

#[component]
pub(super) fn PwBatteryGroup(group: BatteryGroup) -> impl IntoView {
  let key = group.key;
  let tone = group.tone;
  let en = group.en;
  let indices = battery_group_indices(key);
  let size = indices.len();
  let name_key = group_name_key(key);
  let hint_key = group_hint_key(key);
  let cards = indices
    .into_iter()
    .map(|index| view! { <PwBatteryCard index=index /> })
    .collect_view();

  view! {
    <section class="md-pw-group" data-tone=tone data-size=size.to_string()>
      <div class="md-pw-group-head">
        <h3 class="md-pw-group-name">{move || t(name_key)}</h3>
        <span class="md-pw-group-en md-mono">{en}</span>
        <span class="md-pw-group-count md-mono">
          {move || group_count_text(size)}
        </span>
      </div>
      <div class="md-pw-group-hint">
        <span>{move || t(hint_key)}</span>
        <span class="md-mono">{move || t("knowledge.pw-group-readhead")}</span>
      </div>
      <ol class="md-pw-cards">{cards}</ol>
    </section>
  }
}
