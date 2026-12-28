//! 页面文案映射：把 core 的分组 / 形态元数据接到三语词条，并派生页头计数、
//! 面板口径、读数小注与测量对象的拆分标签。
//!
//! 仪表名与「测量对象 / 用途」原文经 `kt_tracked` 走知识库词典（三语译文保留
//! ` / ` 分隔的列表写法）；拆分后的每个量词按译文拆分定位，译文分隔异常时回退
//! 中文原词，不丢条目。

use ham_web_core::meters::{
  METER_FAMILIES, METERS, meter_family_count, meter_family_quantities, meter_quantities,
  meter_segment_count, meter_short_name, meter_targets,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

/// 「测量对象」拆分后的连接符（与原文 ` / ` 写法一致）。
const TARGET_SEP: &str = " / ";

/// 一台仪表「测量对象」的本地化拆分标签（与 [`meter_targets`] 同序）。
pub(super) fn target_labels(unit: usize) -> Vec<String> {
  let Some((_, target_text, _)) = METERS.get(unit) else {
    return Vec::new();
  };
  let zh = meter_targets(unit);
  let localized = kt_tracked(target_text);
  let parts: Vec<&str> = localized.split(TARGET_SEP).map(str::trim).collect();
  if parts.len() == zh.len() && parts.iter().all(|part| !part.is_empty()) {
    parts.into_iter().map(str::to_owned).collect()
  } else {
    zh.into_iter().map(str::to_owned).collect()
  }
}

/// 第 `unit` 台仪表第 `target` 项测量对象的本地化标签。
///
/// 直接在译文拆分结果上取第 `target` 项，不先为整组量词逐项分配 `String`；
/// 译文分隔异常时回退中文原词。
pub(super) fn quantity_label(unit: usize, target: usize) -> String {
  let Some((_, target_text, _)) = METERS.get(unit) else {
    return String::new();
  };
  let zh = meter_targets(unit);
  let localized = kt_tracked(target_text);
  let parts: Vec<&str> = localized.split(TARGET_SEP).map(str::trim).collect();
  let picked: Option<&str> = if parts.len() == zh.len() && parts.iter().all(|part| !part.is_empty())
  {
    parts.get(target).copied()
  } else {
    zh.get(target).copied()
  };
  picked.unwrap_or_default().to_owned()
}

/// 仪表短名：译文去掉括注（`驻波表（SWR 表）` → `驻波表`）。
pub(super) fn short_label(unit: usize) -> String {
  let Some((name, _, _)) = METERS.get(unit) else {
    return String::new();
  };
  meter_short_name(&kt_tracked(name)).to_owned()
}

/// 族头提示：族内「测量对象」词按 core 顺序用 ` / ` 连起来。
pub(super) fn family_hint_text(key: &str) -> String {
  meter_family_quantities(key)
    .iter()
    .map(|quantity| quantity_label(quantity.unit, quantity.target))
    .collect::<Vec<_>>()
    .join(TARGET_SEP)
}

/// 族名词条键（按 `MeterFamily::key`）。
pub(super) fn family_name_key(key: &str) -> &'static str {
  match key {
    "electric" => "knowledge.mtr-family-electric",
    "power" => "knowledge.mtr-family-power",
    "wave" => "knowledge.mtr-family-wave",
    _ => {
      debug_assert!(false, "unknown meter family: {key}");
      "knowledge.mtr-family-wave"
    }
  }
}

/// 表面示意的无障碍名：只画控件布局，不标量程与读数。
pub(super) fn face_aria_text(unit: usize) -> String {
  let name = METERS
    .get(unit)
    .map_or_else(String::new, |&(name, _, _)| kt_tracked(name));
  tf("knowledge.mtr-face-aria", &[&name])
}

/// 页头计数：`9 台仪表`。
pub(super) fn unit_count_text() -> String {
  bay_count_text(METERS.len())
}

/// 页头计数：`17 项测量对象`。
pub(super) fn quantity_count_text() -> String {
  let count = meter_quantities().len();
  tp(
    "knowledge.mtr-count-quantities",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数：`3 族`（复用 `knowledge.an-family-count`）。
pub(super) fn family_count_text() -> String {
  let count = METER_FAMILIES.len();
  tp("knowledge.an-family-count", count, &[&count.to_string()])
}

/// 页头计数：`27 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = meter_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 台数计数：`{} 台仪表`（页头、仪表台槽位与族头共用）。
pub(super) fn bay_count_text(count: usize) -> String {
  tp("knowledge.mtr-count-units", count, &[&count.to_string()])
}

/// 列表项计数：`{} 项`（复用 `learning.exam-schedule-count-checks`）。
pub(super) fn column_count_text(count: usize) -> String {
  tp(
    "learning.exam-schedule-count-checks",
    count,
    &[&count.to_string()],
  )
}

/// 仪表台头右计数：`9 台 · 3 族`。
pub(super) fn rack_meta_text() -> String {
  tf(
    "knowledge.mtr-rack-meta",
    &[&METERS.len().to_string(), &METER_FAMILIES.len().to_string()],
  )
}

/// 01 面板口径：`9 台 · 3 族 · 2 / 4 / 3`。
pub(super) fn bench_meta_text() -> String {
  let split = METER_FAMILIES
    .iter()
    .map(|family| meter_family_count(family.key).to_string())
    .collect::<Vec<_>>()
    .join(" / ");
  tp(
    "knowledge.mtr-bench-meta",
    METERS.len(),
    &[
      &METERS.len().to_string(),
      &METER_FAMILIES.len().to_string(),
      &split,
    ],
  )
}

/// 02 面板口径：`17 项 · 量 → 表`。
pub(super) fn select_meta_text() -> String {
  let count = meter_quantities().len();
  tp("knowledge.mtr-select-meta", count, &[&count.to_string()])
}

/// 读数带第 1 格小注：`3 族 · 电与场 / 功率与匹配 / 波形与频谱`。
pub(super) fn readout_units_sub() -> String {
  let families = METER_FAMILIES.len();
  let names = METER_FAMILIES
    .iter()
    .map(|family| t(family_name_key(family.key)))
    .collect::<Vec<_>>()
    .join(TARGET_SEP);
  tp(
    "knowledge.mtr-readout-units-sub",
    families,
    &[&families.to_string(), &names],
  )
}

/// 读数带第 2 格小注：`9 行「测量对象」按 / 拆分`。
pub(super) fn readout_quantities_sub() -> String {
  let rows = METERS.len();
  tp(
    "knowledge.mtr-readout-quantities-sub",
    rows,
    &[&rows.to_string()],
  )
}

/// 读数带第 3 格小注：`2 + 4 + 3 台仪表`。
pub(super) fn readout_families_sub() -> String {
  let counts: Vec<String> = METER_FAMILIES
    .iter()
    .map(|family| meter_family_count(family.key).to_string())
    .collect();
  let args: Vec<&str> = counts.iter().map(String::as_str).collect();
  tf("knowledge.mtr-readout-families-sub", &args)
}

/// 读数带第 4 格小注：`9 行 × 3 字段`（复用 `knowledge.vna-duts-meta`）。
pub(super) fn readout_strings_sub() -> String {
  let rows = METERS.len();
  tp("knowledge.vna-duts-meta", rows, &[&rows.to_string()])
}
