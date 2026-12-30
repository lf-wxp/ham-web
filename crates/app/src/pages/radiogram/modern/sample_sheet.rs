//! NTS 报文样板：报头 8 槽 → 地址 → BT → 正文 7 组 → BT → 签名。
//!
//! 样例值由 `sample_preamble_values()` / `sample_radiogram()` 派生（检查取正文组数）；
//! 纸面是 `role="group"`，无障碍名含样例报头与正文组数。

use ham_web_core::radiogram_knowledge::{
  ANATOMY_ZONES, NTS_PREAMBLE_FIELDS, SAMPLE_TEXT_GROUPS, sample_preamble_values, sample_radiogram,
};
use leptos::prelude::*;

use super::group_item::RgGroup;
use super::labels::{groups_count_text, sheet_aria_text, zone_name_key};
use super::slot::RgSlot;
use super::zone::RgZone;
use crate::i18n::t;

#[component]
pub(super) fn RgSampleSheet() -> impl IntoView {
  let values = sample_preamble_values();
  let slots = (0..NTS_PREAMBLE_FIELDS.len())
    .map(|index| view! { <RgSlot index=index value=values[index].clone() /> })
    .collect_view();
  let groups = (0..SAMPLE_TEXT_GROUPS.len())
    .map(|index| view! { <RgGroup index=index /> })
    .collect_view();
  let msg = sample_radiogram();
  let addressee = msg.addressee.clone();
  let address = msg.address.clone();
  let signature = msg.signature.clone();

  view! {
    <div
      class="md-rg-sheet"
      role="group"
      aria-label=sheet_aria_text
    >
      <RgZone
        no=ANATOMY_ZONES[0].no
        name_key=zone_name_key(0)
        en=ANATOMY_ZONES[0].en
      />
      <div class="md-rg-sheet-cell">
        <div class="md-rg-slots">{slots}</div>
        <p class="md-rg-sheet-note">
          {move || t("knowledge.rg-preamble-sheet-note")}
        </p>
      </div>

      <RgZone
        no=ANATOMY_ZONES[1].no
        name_key=zone_name_key(1)
        en=ANATOMY_ZONES[1].en
      />
      <div class="md-rg-sheet-cell">
        <p class="md-rg-address md-mono">
          {addressee}
          <br />
          {address}
        </p>
        <p class="md-rg-sheet-note">{move || t("knowledge.rg-address-note")}</p>
      </div>

      <RgZone en="BT" />
      <div class="md-rg-sheet-cell md-rg-sheet-cell--mark">
        <span class="md-rg-bt md-mono">"BT"</span>
        <span class="md-rg-bt-note">{move || t("knowledge.rg-bt-note")}</span>
      </div>

      <RgZone
        no=ANATOMY_ZONES[2].no
        name_key=zone_name_key(2)
        en=ANATOMY_ZONES[2].en
      />
      <div class="md-rg-sheet-cell">
        <ol class="md-rg-groups" aria-label=groups_count_text>
          {groups}
        </ol>
        <p class="md-rg-sheet-note">{move || t("knowledge.rg-text-note")}</p>
      </div>

      <RgZone en="BT" />
      <div class="md-rg-sheet-cell md-rg-sheet-cell--mark">
        <span class="md-rg-bt md-mono">"BT"</span>
        <span class="md-rg-bt-note">{move || t("knowledge.rg-bt-note")}</span>
      </div>

      <RgZone
        no=ANATOMY_ZONES[3].no
        name_key=zone_name_key(3)
        en=ANATOMY_ZONES[3].en
      />
      <div class="md-rg-sheet-cell">
        <p class="md-rg-signature md-mono">{signature}</p>
      </div>
    </div>
  }
}
