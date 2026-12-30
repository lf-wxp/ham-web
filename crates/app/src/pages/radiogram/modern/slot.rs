//! 样板报头的一个槽位：编号 / 状态、中文名 + 英文微标、样例值。
//!
//! 状态与字段表同源（`preamble_status`）：必填实线、可选虚线、自动蓝线；
//! 状态文字同时写出（颜色不单独承载语义）。

use ham_web_core::radiogram_knowledge::{NTS_PREAMBLE_FIELDS, PREAMBLE_EN};
use leptos::prelude::*;

use super::labels::{field_status_kind, slot_state_key, slot_state_tone};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RgSlot(index: usize, value: String) -> impl IntoView {
  let (name, _, _) = NTS_PREAMBLE_FIELDS[index];
  let kind = field_status_kind(index);
  let state_key = slot_state_key(index);
  let state_tone = slot_state_tone(index);
  let en = PREAMBLE_EN.get(index).copied().unwrap_or("");
  let no = format!("{:02}", index + 1);

  view! {
    <div class="md-rg-slot" data-status=kind>
      <div class="md-rg-slot-top">
        <span class="md-rg-slot-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-rg-slot-state" data-tone=state_tone>
          {move || t(state_key)}
        </span>
      </div>
      <span class="md-rg-slot-label">
        {move || kt_tracked(name)}
        <i class="md-rg-slot-en md-mono">{en}</i>
      </span>
      <span class="md-rg-slot-value md-mono">{value}</span>
    </div>
  }
}
