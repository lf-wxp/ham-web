//! 页面文案与派生读数：把 `ham_web_core::eqsl` 的计数、服务角色 / 步骤归属 / 字段来源
//! 接到三语词条。
//!
//! 计数全部来自 core 的数组长度（4 服务 / 6 步 / 5 字段 / 5 + 3 条说明）；角色短标签、
//! 步骤归属与字段值来源在 core 里以中文保存，这里的映射表把它们一一对到词条（能复用既有
//! 词条的复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::eqsl::{
  EQSL_SERVICES, eqsl_note_count, eqsl_note_total, eqsl_service_count, lotw_field_count,
  lotw_note_count, lotw_step_count,
};

use crate::i18n::{excerpt_key, t, tf, tp};

/// 两位编号（序号、读数、计数用）。
pub(super) fn pad2(n: usize) -> String {
  format!("{n:02}")
}

/// 页头标签 1：`{} 服务`。
pub(super) fn service_count_text() -> String {
  let count = eqsl_service_count();
  tp(
    "knowledge.eqsl-count-services",
    count,
    &[&count.to_string()],
  )
}

/// 页头标签 2：`{} 步链路`。
pub(super) fn step_count_text() -> String {
  let count = lotw_step_count();
  tp("knowledge.eqsl-count-steps", count, &[&count.to_string()])
}

/// 页头标签 3：`{} 字段`（复用通联实务的字段计数词条）。
pub(super) fn field_count_text() -> String {
  let count = lotw_field_count();
  tf("knowledge.op-run-count-log", &[&count.to_string()])
}

/// 页头标签 4：`{} 条说明`。
pub(super) fn note_count_text() -> String {
  let count = eqsl_note_total();
  tp("knowledge.eqsl-count-notes", count, &[&count.to_string()])
}

/// 01 面板口径：`{} 家平台 · 类型 / 说明 / 本页角色`。
pub(super) fn services_meta_text() -> String {
  let count = eqsl_service_count();
  tp("knowledge.eqsl-services-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`01–{} · ARRL / TQSL / 本站 / LoTW 接力`（末位步号由源表长度派生）。
pub(super) fn steps_meta_text() -> String {
  tf("knowledge.eqsl-steps-meta", &[&pad2(lotw_step_count())])
}

/// 04 面板口径：`{} 条 LoTW 边界 + {} 条说明要点`。
pub(super) fn ledger_meta_text() -> String {
  let boundaries = lotw_note_count();
  let notes = eqsl_note_count();
  tp(
    "knowledge.eqsl-ledger-meta",
    boundaries,
    &[&boundaries.to_string(), &notes.to_string()],
  )
}

/// 读数 1 小注：`家 · LoTW / eQSL / QRZ Logbook / Club Log`（服务名按源表顺序连接）。
pub(super) fn services_unit_text() -> String {
  let names = EQSL_SERVICES
    .iter()
    .map(|service| service.0)
    .collect::<Vec<_>>()
    .join(" / ");
  tf("knowledge.eqsl-readout-services-unit", &[&names])
}

/// 读数 2 小注：`步 · 证书 → 回写`。
pub(super) fn steps_unit_text() -> String {
  t("knowledge.eqsl-readout-steps-unit")
}

/// 读数 3 小注：`项 · 与 MY_* 一致`。
pub(super) fn fields_unit_text() -> String {
  t("knowledge.eqsl-readout-fields-unit")
}

/// 读数 4 小注：`条 · 5 + 3`（两个数由两组说明的长度派生）。
pub(super) fn notes_unit_text() -> String {
  let boundaries = lotw_note_count();
  let notes = eqsl_note_count();
  tf(
    "knowledge.eqsl-readout-notes-unit",
    &[&boundaries.to_string(), &notes.to_string()],
  )
}

/// 服务角色短标签（core 中文）→ 三语词条键。
pub(super) const SERVICE_TAG_ENTRIES: [(&str, &str); 4] = [
  ("奖状主通道", "knowledge.eqsl-tag-lotw"),
  ("卡片交换", "knowledge.eqsl-tag-eqsl"),
  ("在线日志", "knowledge.eqsl-tag-qrz"),
  ("分析与 OQRS", "knowledge.eqsl-tag-clublog"),
];

/// 步骤归属标签（core 中文）→ 三语词条键。
pub(super) const STEP_LANE_ENTRIES: [(&str, &str); 6] = [
  ("ARRL · TQSL", "knowledge.eqsl-lane-cert"),
  ("TQSL", "knowledge.eqsl-lane-station"),
  ("本站 · 导出", "knowledge.eqsl-lane-export"),
  ("TQSL · 本机", "knowledge.eqsl-lane-sign"),
  ("TQSL · LoTW", "knowledge.eqsl-lane-upload"),
  ("本站 · 回写", "knowledge.eqsl-lane-writeback"),
];

/// 字段值来源（core 中文）→ 三语词条键；`本台信息` 与 `按呼号前缀推断` 复用日志页词条。
pub(super) const FIELD_SOURCE_ENTRIES: [(&str, &str); 3] = [
  ("本台信息", "log.station-info"),
  ("按呼号前缀推断", "log.tqsl-from-prefix"),
  ("按实体推断", "knowledge.eqsl-from-entity"),
];

/// 字段定位键（core `LOTW_FIELD_META.key`）→ 字段名词条键（照 TQSL 对话框顺序）。
pub(super) const FIELD_LABEL_ENTRIES: [(&str, &str); 5] = [
  ("callsign", "log.station-callsign"),
  ("dxcc", "log.dxcc-entities"),
  ("cq", "contest.cq-zone"),
  ("itu", "log.tqsl-itu-zone"),
  ("grid", "log.grid"),
];

/// 服务角色短标签翻成当前语言；未知值原样返回。
pub(super) fn service_tag_text(value: &str) -> String {
  excerpt_key(&SERVICE_TAG_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 步骤归属标签翻成当前语言；未知值原样返回。
pub(super) fn step_lane_text(value: &str) -> String {
  excerpt_key(&STEP_LANE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 字段值来源翻成当前语言；未知值原样返回。
pub(super) fn field_source_text(value: &str) -> String {
  excerpt_key(&FIELD_SOURCE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 字段名翻成当前语言；未知定位键原样返回。
pub(super) fn field_label_text(key: &str) -> String {
  FIELD_LABEL_ENTRIES
    .iter()
    .find_map(|&(field, label)| (field == key).then(|| t(label)))
    .unwrap_or_else(|| key.to_owned())
}
