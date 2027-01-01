//! 页面文案映射：把 core 的功率档 / 装台摘词 / 要点短标签接到三语词条，
//! 并派生页头计数与面板口径。
//!
//! 摘词与短标签在 core 里以中文保存；这里的映射表把它们一一对到词条（能复用既有词条的复用），
//! 单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::qrp::{
  qrp_concept_count, qrp_power_concept_count, qrp_prop_concept_count, qrp_rig_count,
  qrp_tier_count, qrp_tip_count,
};

use crate::i18n::{excerpt_key, t, tp};

/// 页头计数 1：`{} 个概念`（复用易混概念页的计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = qrp_concept_count();
  tp(
    "exam.confusables-concepts-count",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 2：`{} 件设备`。
pub(super) fn rig_count_text() -> String {
  let count = qrp_rig_count();
  tp("knowledge.qrp-count-rigs", count, &[&count.to_string()])
}

/// 页头计数 3：`{} 条要点`（复用 CW 操作页的计数词条）。
pub(super) fn tip_count_text() -> String {
  let count = qrp_tip_count();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 01 面板口径：`4 档口径 · 3 条概念`。
pub(super) fn power_meta_text() -> String {
  let tiers = qrp_tier_count();
  let concepts = qrp_power_concept_count();
  tp(
    "knowledge.qrp-power-meta",
    tiers,
    &[&tiers.to_string(), &concepts.to_string()],
  )
}

/// 02 面板口径：`2 条概念 · 模式 / 频点`。
pub(super) fn prop_meta_text() -> String {
  let count = qrp_prop_concept_count();
  tp("knowledge.qrp-prop-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`4 件 · 收发信机 / 套件 / 天线 / 电源`。
pub(super) fn kit_meta_text() -> String {
  let count = qrp_rig_count();
  tp("knowledge.qrp-kit-meta", count, &[&count.to_string()])
}

/// 04 面板口径：`4 条 · 传播 / 模式 / 报功率 / 赛事`。
pub(super) fn tips_meta_text() -> String {
  let count = qrp_tip_count();
  tp("knowledge.qrp-tips-meta", count, &[&count.to_string()])
}

/// 功率档名称（core 中文）→ 三语词条键。
pub(super) const TIER_NAME_ENTRIES: [(&str, &str); 4] = [
  ("QRPp", "knowledge.qrp-tier-qrpp-name"),
  ("QRP · CW", "knowledge.qrp-tier-cw-name"),
  ("QRP · SSB", "knowledge.qrp-tier-ssb-name"),
  ("机型降功率", "knowledge.qrp-tier-derate-name"),
];

/// 功率档注（core 中文）→ 三语词条键。
pub(super) const TIER_NOTE_ENTRIES: [(&str, &str); 3] = [
  ("极小功率", "knowledge.qrp-tier-qrpp-note"),
  ("传统口径", "knowledge.qrp-tier-trad-note"),
  ("如 G90", "knowledge.qrp-tier-derate-note"),
];

/// 装台摘词（core 中文）→ 三语词条键；`谐振` 复用天线理论页的既有词条。
pub(super) const RIG_KEY_ENTRIES: [(&str, &str); 9] = [
  ("内置电池", "knowledge.qrp-key-battery"),
  ("可降功率", "knowledge.qrp-key-derate"),
  ("低成本", "knowledge.qrp-key-low-cost"),
  ("焊接入门", "knowledge.qrp-key-soldering"),
  ("谐振", "knowledge.at-fig-resonance"),
  ("全尺寸", "knowledge.qrp-key-full-size"),
  ("轻便", "knowledge.qrp-key-light"),
  ("放电好", "knowledge.qrp-key-discharge"),
  ("效率 > 功率", "knowledge.qrp-key-efficiency"),
];

/// 上台要点短标签（core 中文）→ 三语词条键；`传播` / `模式` 复用既有短标签词条。
pub(super) const TIP_TAG_ENTRIES: [(&str, &str); 4] = [
  ("传播", "rpg.station-propagation"),
  ("模式", "log.mode"),
  ("报功率", "knowledge.qrp-tag-report"),
  ("赛事", "knowledge.qrp-tag-awards"),
];

/// 概念读数标签（core 中文）→ 三语词条键；`功率` 复用竞赛功率词条，`CW` / `SSB` 直接显示。
pub(super) const READ_LABEL_ENTRIES: [(&str, &str); 1] = [("功率", "contest.power")];

/// 功率档名称翻成当前语言；未知值原样返回。
pub(super) fn tier_name_text(value: &str) -> String {
  excerpt_key(&TIER_NAME_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 功率档注翻成当前语言；未知值原样返回。
pub(super) fn tier_note_text(value: &str) -> String {
  excerpt_key(&TIER_NOTE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 装台摘词翻成当前语言；未知值原样返回。
pub(super) fn rig_key_text(value: &str) -> String {
  excerpt_key(&RIG_KEY_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 上台要点短标签翻成当前语言；未知值原样返回。
pub(super) fn tip_tag_text(value: &str) -> String {
  excerpt_key(&TIP_TAG_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 概念读数标签翻成当前语言；`CW` / `SSB` 等缩写原样返回。
pub(super) fn read_label_text(value: &str) -> String {
  excerpt_key(&READ_LABEL_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}
