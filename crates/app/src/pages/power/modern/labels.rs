//! 页面文案映射：把 core 的分组 / 母线 / 红线 / 应急摘词接到三语词条，并派生页头计数、
//! 面板口径、读数小注与电压尺读法。
//!
//! 组名、提示、节点、红线标题与应急名词在 core 里以中文派生值保存；这里的映射表把它们
//! 一一对到词条，单测保证每条中文词条与 core 摘词逐字一致。

use ham_web_core::power::{
  BATTERIES, BATTERY_GROUPS, BATTERY_META, POWER_BUS_RULES, POWER_KIT, POWER_SAFETY, POWER_STORAGE,
  POWER_TIPS, battery_group_count, battery_scale_percent, power_segment_count,
};

use crate::data::kt_tracked;
use crate::i18n::{decimal_comma, t, tf, tp};

/// 页头计数：`5 电池`。
pub(super) fn battery_count_text() -> String {
  let count = BATTERIES.len();
  tp("knowledge.pw-count-batteries", count, &[&count.to_string()])
}

/// 页头计数：`6 要点`（复用 `knowledge.lc-tip-count`）。
pub(super) fn tip_count_text() -> String {
  let count = POWER_TIPS.len();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`21 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = power_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 页头导语：四个计数都由源表长度派生。
pub(super) fn intro_text() -> String {
  let batteries = BATTERIES.len().to_string();
  let safety = POWER_SAFETY.len().to_string();
  let kit = POWER_KIT.len().to_string();
  let storage = POWER_STORAGE.len().to_string();
  tf("knowledge.pw-intro", &[&batteries, &safety, &kit, &storage])
}

/// 01 面板口径：`5 种 · 2 组`。
pub(super) fn rack_meta_text() -> String {
  let batteries = BATTERIES.len();
  let groups = BATTERY_GROUPS.len();
  tp(
    "knowledge.pw-rack-meta",
    batteries,
    &[&batteries.to_string(), &groups.to_string()],
  )
}

/// 分组头右计数：`2 种`（复用 `knowledge.dm-kind-count`）。
pub(super) fn group_count_text(count: usize) -> String {
  tp("knowledge.dm-kind-count", count, &[&count.to_string()])
}

/// 分组名称词条键（按 `BatteryGroup::key`）。
pub(super) fn group_name_key(key: &str) -> &'static str {
  match key {
    "pack" => "knowledge.pw-group-pack",
    _ => "knowledge.pw-group-cell",
  }
}

/// 分组提示词条键（按 `BatteryGroup::key`）。
pub(super) fn group_hint_key(key: &str) -> &'static str {
  match key {
    "pack" => "knowledge.pw-group-pack-hint",
    _ => "knowledge.pw-group-cell-hint",
  }
}

/// 电池卡右上角的组标签词条键（`12V 级` / `单节`）。
pub(super) fn cell_group_tag_key(group: &str) -> &'static str {
  match group {
    "pack" => "knowledge.pw-cell-pack-tag",
    _ => "knowledge.pw-cell-single",
  }
}

/// 单格 / 单节单位词条键（core 的 `单格` / `单节`）。
pub(super) fn cell_unit_key(label: &str) -> &'static str {
  match label {
    "单格" => "knowledge.pw-cell-grid-unit",
    _ => "knowledge.pw-cell-single",
  }
}

/// 电池卡大字读数：`2V` / `3.2V`；西语按逗号小数并留空格（`3,2 V`）。
pub(super) fn cell_value_text(index: usize) -> String {
  let Some(meta) = BATTERY_META.get(index) else {
    return String::new();
  };
  if decimal_comma() {
    format!("{} V", meta.cell_digits.replace('.', ","))
  } else {
    format!("{}V", meta.cell_digits)
  }
}

/// 0–4V 电压尺的定位百分比（由 core 按单格 / 单节读数换算）。
pub(super) fn gauge_pct(index: usize) -> String {
  BATTERY_META.get(index).map_or_else(
    || "0%".to_owned(),
    |meta| battery_scale_percent(meta.scale_tenths),
  )
}

/// 电压尺的语义名：本地化电压串 + 尺说明；越界索引返回空串，不拼出缺主语的残句。
pub(super) fn gauge_aria_text(index: usize) -> String {
  let Some(&(_, voltage, _)) = BATTERIES.get(index) else {
    return String::new();
  };
  let voltage = kt_tracked(voltage);
  tf("knowledge.pw-gauge-aria", &[&voltage])
}

/// 读数小注 1：`2 成组 · 3 单节`。
pub(super) fn readout_batteries_sub() -> String {
  let pack = battery_group_count("pack").to_string();
  let cell = battery_group_count("cell").to_string();
  tf("knowledge.pw-readout-batteries-sub", &[&pack, &cell])
}

/// 读数小注 2：`电压 · 线材 · 安全 · 应急`。
pub(super) fn readout_tips_sub() -> String {
  t("knowledge.pw-readout-tips-sub")
}

/// 读数小注 3：`对应 12V 铅酸浮充`。
pub(super) fn readout_bus_sub() -> String {
  t("knowledge.pw-readout-bus-sub")
}

/// 读数小注 4：`电瓶 · 太阳能板 · 控制器 · 熔断`。
pub(super) fn readout_kit_sub() -> String {
  t("knowledge.pw-readout-kit-sub")
}

/// 02 面板口径：`三节点单线图 · 2 条口径`。
pub(super) fn bus_meta_text() -> String {
  let count = POWER_BUS_RULES.len();
  tp("knowledge.pw-bus-meta", count, &[&count.to_string()])
}

/// 02 节点名称词条键（`电台` 复用 `knowledge.dvn-hop-radio`）。
pub(super) fn node_name_key(key: &str) -> &'static str {
  match key {
    "source" => "knowledge.pw-node-source",
    "line" => "knowledge.pw-node-line",
    _ => "knowledge.dvn-hop-radio",
  }
}

/// 母线屏三节点标签的词条键（中线写成 `线材 · 接头`）。
pub(super) fn busboard_label_key(key: &str) -> &'static str {
  match key {
    "line" => "knowledge.pw-bb-label-line",
    _ => node_name_key(key),
  }
}

/// 02 节点读数的词条键（`13.8V` 在电源 / 电台两节点共用）。
pub(super) fn node_value_key(key: &str) -> &'static str {
  match key {
    "line" => "knowledge.pw-node-line-value",
    _ => "knowledge.pw-bus-reading",
  }
}

/// 02 节点注记词条键。
pub(super) fn node_note_key(key: &str) -> &'static str {
  match key {
    "source" => "knowledge.pw-node-source-note",
    "line" => "knowledge.pw-node-line-note",
    _ => "knowledge.pw-node-radio-note",
  }
}

/// 02 口径标签词条键（`电压` 复用 `tools.voltage`）。
pub(super) fn rule_label_key(key: &str) -> &'static str {
  match key {
    "voltage" => "tools.voltage",
    _ => "knowledge.pw-rule-current-label",
  }
}

/// 02 口径主读数词条键。
pub(super) fn rule_title_key(key: &str) -> &'static str {
  match key {
    "voltage" => "knowledge.pw-rule-voltage-title",
    _ => "knowledge.pw-rule-current-title",
  }
}

/// 02 口径副注词条键。
pub(super) fn rule_sub_key(key: &str) -> &'static str {
  match key {
    "voltage" => "knowledge.pw-rule-voltage-sub",
    _ => "knowledge.pw-rule-current-sub",
  }
}

/// 03 面板口径：`2 条`（复用 `exam.formula-item-count`）。
pub(super) fn safety_meta_text() -> String {
  let count = POWER_SAFETY.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 红线语气药丸词条键（`严禁` / `必须`）。
pub(super) fn safety_verdict_key(key: &str) -> &'static str {
  match key {
    "short" => "knowledge.pw-safety-verdict-do-not",
    _ => "knowledge.pw-safety-verdict-check",
  }
}

/// 红线标题词条键。
pub(super) fn safety_title_key(key: &str) -> &'static str {
  match key {
    "short" => "knowledge.pw-safety-short-title",
    _ => "knowledge.pw-safety-charger-title",
  }
}

/// 04 面板口径：`4 件套 · 3 条存放要求`。
pub(super) fn kit_meta_text() -> String {
  let kit = POWER_KIT.len();
  let storage = POWER_STORAGE.len();
  tp(
    "knowledge.pw-kit-meta",
    kit,
    &[&kit.to_string(), &storage.to_string()],
  )
}

/// 应急套件词条键（按 `PowerTerm::key`）。
pub(super) fn kit_term_key(key: &str) -> &'static str {
  match key {
    "battery" => "knowledge.pw-kit-battery",
    "solar" => "knowledge.pw-kit-solar",
    "controller" => "knowledge.pw-kit-controller",
    _ => "knowledge.pw-kit-fuse",
  }
}

/// 长期存放要求词条键（按 `PowerTerm::key`）。
pub(super) fn storage_term_key(key: &str) -> &'static str {
  match key {
    "charge" => "knowledge.pw-store-charge",
    "topup" => "knowledge.pw-store-topup",
    _ => "knowledge.pw-store-deep",
  }
}
