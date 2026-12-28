//! 一张电池卡：编号 / 名称 / 组标签 → 单格 / 单节大字 + 单位 → 0–4V 电压尺 →
//! 「原文电压」整串 → 备注整句。
//!
//! 名称、完整电压串与备注经 `kt_tracked` 走知识库词典；大字、电压尺与组标签由
//! [`super::labels`] 从 core 元数据派生，不改写原文整句。

use ham_web_core::power::{BATTERIES, BATTERY_GROUPS, BATTERY_META};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{cell_group_tag_key, cell_unit_key, cell_value_text};
use super::voltage_gauge::PwVoltageGauge;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwBatteryCard(index: usize) -> impl IntoView {
  let (name, voltage, desc) = BATTERIES[index];
  let meta = BATTERY_META[index];
  let tone = BATTERY_GROUPS
    .iter()
    .find(|group| group.key == meta.group)
    .map_or("blue", |group| group.tone);
  let no = format_ordinal(index);
  let group_key = meta.group;
  let tag_key = cell_group_tag_key(group_key);
  let unit_key = cell_unit_key(meta.cell_label);

  view! {
    <li class="md-pw-cell" data-tone=tone>
      <div class="md-pw-cell-top">
        <span class="md-pw-cell-no md-mono">{no}</span>
        <b class="md-pw-cell-name">{move || kt_tracked(name)}</b>
        <span class="md-pw-cell-group md-mono">{move || t(tag_key)}</span>
      </div>
      <div class="md-pw-cell-read">
        <b class="md-pw-cell-volt md-mono">{move || cell_value_text(index)}</b>
        <span class="md-pw-cell-unit">{move || t(unit_key)}</span>
      </div>
      <PwVoltageGauge index=index />
      <div class="md-pw-cell-origin md-mono">
        <span>{move || t("knowledge.pw-cell-origin")}</span>
        {move || kt_tracked(voltage)}
      </div>
      <p class="md-pw-cell-desc">{move || kt_tracked(desc)}</p>
    </li>
  }
}
