//! 页面文案与派生读数：把 `ham_web_core::dxpedition` 的计数、档案元数据与摘词接到三语词条。
//!
//! core 只有 5 条概念与 5 条要点原文；编号、英文代号、摘词、阶段与短名都是呈现层，
//! 不新增呼号、日期、频率或远征队名。中文摘词按映射表对到三语词条（能复用既有词条的
//! 复用），单测保证 core 的每条摘词都在表里登记。

use ham_web_core::dxpedition::{
  dxped_concept_count, dxped_search_count, dxped_segment_count, dxped_tip_count,
};
use ham_web_core::text::format_two_digits;

use crate::i18n::{excerpt_key, t, tf, tp};

/// 4 项读数中的一格：数值、单位、标签、小注与色相。
pub(super) struct ReadoutCell {
  pub value: String,
  pub unit: String,
  pub label: String,
  pub note: String,
  pub tone: &'static str,
}

/// 4 项读数：核心概念 / 追台规程 / 正文段 / 站内搜索（数值全部由 core 长度派生）。
pub(super) fn readout_cells() -> Vec<ReadoutCell> {
  let concepts = dxped_concept_count();
  let tips = dxped_tip_count();
  let segments = dxped_segment_count();
  let search = dxped_search_count();
  let concept_arg = concepts.to_string();
  let tip_arg = tips.to_string();
  vec![
    ReadoutCell {
      value: format_two_digits(concepts),
      unit: tp("rpg.dex-unit", concepts, &[]),
      label: t("radio.key-concepts-heading"),
      note: t("knowledge.dxp-readout-concepts-note"),
      tone: "accent",
    },
    ReadoutCell {
      value: format_two_digits(tips),
      unit: tp("knowledge.dxp-readout-unit-tips", tips, &[]),
      label: t("knowledge.dxp-readout-protocol"),
      note: t("knowledge.dxp-readout-protocol-note"),
      tone: "blue",
    },
    ReadoutCell {
      value: segments.to_string(),
      unit: t("knowledge.bn-readout-segments"),
      label: t("knowledge.dxp-readout-text"),
      note: tf("knowledge.dxp-readout-text-note", &[&concept_arg, &tip_arg]),
      tone: "gold",
    },
    ReadoutCell {
      value: search.to_string(),
      unit: tp("knowledge.dxp-readout-unit-search", search, &[]),
      label: t("knowledge.dxp-readout-search"),
      note: tf(
        "knowledge.dxp-readout-search-note",
        &[&concept_arg, &tip_arg],
      ),
      tone: "violet",
    },
  ]
}

/// 页头计数 1：`5 概念`（复用概念计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = dxped_concept_count();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数 2：`5 要点`（复用要点计数词条）。
pub(super) fn tip_count_text() -> String {
  let count = dxped_tip_count();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头计数 3：`15 段文字`（复用段数词条）。
pub(super) fn segment_count_text() -> String {
  let count = dxped_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`5 条`。
pub(super) fn dossier_meta_text() -> String {
  let count = dxped_concept_count();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 02 面板口径：`5 步`。
pub(super) fn protocol_meta_text() -> String {
  let count = dxped_tip_count();
  tp("knowledge.dcm-step-count", count, &[&count.to_string()])
}

/// 概念摘词（core 元数据中文）→ 三语词条键。
pub(super) const CONCEPT_KEY_KEYS: [(&str, &str); 5] = [
  ("临时设台 · 满足全球需求", "knowledge.dxp-key-mission"),
  ("按活跃台数量 · 越稀有越热", "knowledge.dxp-key-rarity"),
  ("多人 · 多机 · 多波段 · 轮班", "knowledge.dxp-key-crew"),
  ("赞助 · 募捐 · OQRS", "knowledge.dxp-key-fund"),
  ("Club Log · LoTW · 全球核对", "knowledge.dxp-key-log"),
];

/// 概念摘词译文；未登记时回落 core 原文。
pub(super) fn concept_key_text(key: &str) -> String {
  excerpt_key(&CONCEPT_KEY_KEYS, key).map_or_else(|| key.to_owned(), t)
}

/// 远征条四行摘词（core 元数据中文）→ 三语词条键（FUND 与概念 D4 摘词共用一条）。
pub(super) const STRIP_ROW_KEYS: [(&str, &str); 4] = [
  ("Most Wanted · 越稀有越热", "knowledge.dxp-strip-why"),
  (
    "多操作员 · 多设备 · 多波段 · 轮班",
    "knowledge.dxp-strip-crew",
  ),
  ("赞助 · 募捐 · OQRS", "knowledge.dxp-key-fund"),
  ("Club Log · LoTW", "knowledge.dxp-strip-log"),
];

/// 远征条摘词译文；未登记时回落 core 原文。
pub(super) fn strip_row_text(text: &str) -> String {
  excerpt_key(&STRIP_ROW_KEYS, text).map_or_else(|| text.to_owned(), t)
}

/// 规程阶段（core 元数据中文）→ 三语词条键（`收尾` 复用 CW 相位词条）。
pub(super) const PHASE_KEYS: [(&str, &str); 5] = [
  ("出发前", "knowledge.dxp-phase-before"),
  ("呼叫时", "knowledge.dxp-phase-calling"),
  ("轮候", "knowledge.dxp-phase-queue"),
  ("收尾", "knowledge.cw-phase-close-title"),
  ("全程", "knowledge.dxp-phase-always"),
];

/// 规程阶段译文；未登记时回落 core 原文。
pub(super) fn phase_text(phase: &str) -> String {
  excerpt_key(&PHASE_KEYS, phase).map_or_else(|| phase.to_owned(), t)
}

/// 规程短名（core 元数据中文）→ 三语词条键。
pub(super) const SHORT_KEYS: [(&str, &str); 5] = [
  ("先读情报", "knowledge.dxp-short-intel"),
  ("守住 split", "knowledge.dxp-short-split"),
  ("等点名", "knowledge.dxp-short-queue"),
  ("走确认", "knowledge.dxp-short-confirm"),
  ("不制造干扰", "knowledge.dxp-short-silence"),
];

/// 规程短名译文；未登记时回落 core 原文。
pub(super) fn short_text(short: &str) -> String {
  excerpt_key(&SHORT_KEYS, short).map_or_else(|| short.to_owned(), t)
}

/// 摘词标签（含汉字的那几条）→ 三语词条键；纯拉丁标签（`DX Cluster` / `split` / `OQRS` /
/// `LoTW`）原样显示。
pub(super) const CHIP_KEYS: [(&str, &str); 13] = [
  ("公告板", "knowledge.dxp-chip-board"),
  ("时间", "log.time"),
  ("频率", "contest.freq"),
  ("指定收听", "knowledge.dxp-chip-listening"),
  ("不占用发射频", "knowledge.dxp-chip-tx"),
  ("分区", "radio.zone-label"),
  ("前缀", "radio.prefix"),
  ("大洲", "radio.continent"),
  ("耐心", "knowledge.dxp-chip-patience"),
  ("QSL 卡", "knowledge.dxp-chip-qsl"),
  ("重复呼叫", "knowledge.dxp-chip-repeat"),
  ("错误频率", "knowledge.dxp-chip-wrong-freq"),
  ("干扰", "knowledge.anz-tag-noise"),
];

/// 摘词标签译文；未登记时回落 core 原文（纯拉丁标签保持不变）。
pub(super) fn chip_text(chip: &str) -> String {
  excerpt_key(&CHIP_KEYS, chip).map_or_else(|| chip.to_owned(), t)
}
