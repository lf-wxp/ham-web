//! 页面文案映射：把 core 的分组 / 泳道 / 公式摘词接到三语词条，并派生页头计数、
//! 面板口径与读数带小注。
//!
//! 组名、提示、公式说明行在 core 里以中文派生值保存；这里的映射表把它们一一对到
//! `knowledge.el-*` 词条，单测保证每条中文词条与 core 摘词逐字一致。

use ham_web_core::electronics::{
  CIRCUITS, COMPONENTS, ELECTRONIC_CIRCUIT_META, ELECTRONIC_LANES, ELECTRONIC_PART_GROUPS,
  ELECTRONIC_PART_META, FORMULAS, electronics_part_group_count, electronics_segment_count,
};

use crate::i18n::{t, tp};

/// 页头计数：`10 元件`。
pub(super) fn part_count_text() -> String {
  let count = COMPONENTS.len();
  tp("knowledge.el-count-parts", count, &[&count.to_string()])
}

/// 页头计数：`8 电路`。
pub(super) fn circuit_count_text() -> String {
  let count = CIRCUITS.len();
  tp("knowledge.el-count-circuits", count, &[&count.to_string()])
}

/// 页头计数：`8 公式`（复用 `knowledge.dcm-formula-count`）。
pub(super) fn formula_count_text() -> String {
  let count = FORMULAS.len();
  tp("knowledge.dcm-formula-count", count, &[&count.to_string()])
}

/// 页头计数：`62 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = electronics_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`10 件 · 3 组`。
pub(super) fn parts_meta_text() -> String {
  let parts = COMPONENTS.len();
  let groups = ELECTRONIC_PART_GROUPS.len();
  tp(
    "knowledge.el-parts-meta",
    parts,
    &[&parts.to_string(), &groups.to_string()],
  )
}

/// 03 面板口径：`8 单元 · 4 条泳道`。
pub(super) fn circuits_meta_text() -> String {
  let circuits = CIRCUITS.len();
  let lanes = ELECTRONIC_LANES.len();
  tp(
    "knowledge.el-circuits-meta",
    circuits,
    &[&circuits.to_string(), &lanes.to_string()],
  )
}

/// 04 面板口径：`8 条 · 不含计算器`。
pub(super) fn formulas_meta_text() -> String {
  let formulas = FORMULAS.len();
  tp(
    "knowledge.el-formulas-meta",
    formulas,
    &[&formulas.to_string()],
  )
}

/// 识别台右栏口径：`10 题源`。
pub(super) fn quiz_sources_text() -> String {
  let count = COMPONENTS.len();
  tp("knowledge.el-quiz-sources", count, &[&count.to_string()])
}

/// 识别台题源块口径：`10 种元件`。
pub(super) fn pool_count_text() -> String {
  let count = COMPONENTS.len();
  tp("knowledge.el-pool-count", count, &[&count.to_string()])
}

/// 符号墙角标：`10 个符号`。
pub(super) fn wall_symbols_text() -> String {
  let count = COMPONENTS.len();
  tp("knowledge.el-wall-symbols", count, &[&count.to_string()])
}

/// 符号墙的语义名：`10 种元件的通用符号：电阻、电容、…`；元件名走知识库词典，随语言变化。
pub(super) fn wall_aria_text() -> String {
  let count = COMPONENTS.len();
  let separator = t("knowledge.qcode-alias-sep");
  let names = COMPONENTS
    .iter()
    .map(|&(name, _, _)| crate::data::kt_tracked(name))
    .collect::<Vec<_>>()
    .join(&separator);
  tp(
    "knowledge.el-wall-aria",
    count,
    &[&count.to_string(), &names],
  )
}

/// 识别台题源提示：`10 种元件都可能出题：…`。
pub(super) fn pool_note_text() -> String {
  let count = COMPONENTS.len();
  tp("knowledge.el-pool-note", count, &[&count.to_string()])
}

/// 读数带第 1 格小注：`3 无源 · 4 半导体 · 3 磁与保护`。
pub(super) fn readout_parts_sub() -> String {
  let passive = electronics_part_group_count("passive");
  let semi = electronics_part_group_count("semi");
  let mag = electronics_part_group_count("mag");
  tp(
    "knowledge.el-readout-parts-sub",
    passive,
    &[&passive.to_string(), &semi.to_string(), &mag.to_string()],
  )
}

/// 读数带第 2 格小注：`4 组 · 连接 / 选频 / 整流 / 放大`。
pub(super) fn readout_circuits_sub() -> String {
  let groups = ELECTRONIC_LANES.len();
  tp(
    "knowledge.el-readout-circuits-sub",
    groups,
    &[&groups.to_string()],
  )
}

/// 读数带第 3 格小注：`欧姆 · 功率 · 谐振 · RC · λ · dB`。
pub(super) fn readout_formulas_sub() -> String {
  t("knowledge.el-readout-formulas-sub")
}

/// 读数带第 4 格小注：`10 题源 · 四选一 · 计数只在内存`。
pub(super) fn readout_quiz_sub() -> String {
  let sources = COMPONENTS.len();
  tp(
    "knowledge.el-readout-quiz-sub",
    sources,
    &[&sources.to_string()],
  )
}

/// 抽题口径的整句（含元件数占位）。
pub(super) fn rule_pick_body() -> String {
  let count = COMPONENTS.len();
  tp("knowledge.el-rule-pick-body", count, &[&count.to_string()])
}

/// 分组名称词条键（按 `ElectronicPartGroup::key`）。
pub(super) fn group_name_key(key: &str) -> &'static str {
  match key {
    "passive" => "knowledge.el-group-passive",
    "semi" => "knowledge.el-group-semi",
    _ => "knowledge.el-group-mag",
  }
}

/// 分组提示词条键（按 `ElectronicPartGroup::key`）。
pub(super) fn group_hint_key(key: &str) -> &'static str {
  match key {
    "passive" => "knowledge.el-group-passive-hint",
    "semi" => "knowledge.el-group-semi-hint",
    _ => "knowledge.el-group-mag-hint",
  }
}

/// 泳道名称词条键（按 `ElectronicLane::key`）。
pub(super) fn lane_name_key(key: &str) -> &'static str {
  match key {
    "connect" => "knowledge.el-lane-connect",
    "select" => "knowledge.el-lane-select",
    "rect" => "knowledge.el-lane-rect",
    _ => "knowledge.el-lane-amp",
  }
}

/// 泳道提示词条键（按 `ElectronicLane::key`）。
pub(super) fn lane_hint_key(key: &str) -> &'static str {
  match key {
    "connect" => "knowledge.el-lane-connect-hint",
    "select" => "knowledge.el-lane-select-hint",
    "rect" => "knowledge.el-lane-rect-hint",
    _ => "knowledge.el-lane-amp-hint",
  }
}

/// 公式说明行词条键（按公式 `key` 与行序号）。
pub(super) fn formula_note_key(formula_key: &str, line: usize) -> &'static str {
  match (formula_key, line) {
    ("ohm", 0) => "knowledge.el-fnote-ohm",
    ("power", 0) => "knowledge.el-fnote-power",
    ("series", 0) => "knowledge.el-fnote-series",
    ("parallel", 0) => "knowledge.el-fnote-parallel-1",
    ("parallel", 1) => "knowledge.el-fnote-parallel-2",
    ("resonance", 0) => "knowledge.el-fnote-resonance",
    ("rc", 0) => "knowledge.el-fnote-rc",
    ("wavelength", 0) => "knowledge.el-fnote-wavelength",
    ("db", 0) => "knowledge.el-fnote-db-1",
    ("db", 1) => "knowledge.el-fnote-db-2",
    _ => "",
  }
}

/// 公式顶部的单位 / 类别标签（`直流` 走界面词条，其余是符号）。
pub(super) fn formula_tag_text(key: &str, tag: &'static str) -> String {
  if key == "ohm" {
    t("knowledge.el-ftag-dc")
  } else {
    tag.to_owned()
  }
}

/// 一条元件所属的分组（按 [`COMPONENTS`] 下标）。
pub(super) fn part_group(
  index: usize,
) -> Option<&'static ham_web_core::electronics::ElectronicPartGroup> {
  let meta = ELECTRONIC_PART_META.get(index)?;
  ELECTRONIC_PART_GROUPS
    .iter()
    .find(|group| group.key == meta.group)
}

/// 一条电路单元所属泳道的色相（按 [`CIRCUITS`] 下标）。
pub(super) fn circuit_tone(index: usize) -> &'static str {
  ELECTRONIC_CIRCUIT_META
    .get(index)
    .and_then(|meta| ELECTRONIC_LANES.iter().find(|lane| lane.key == meta.lane))
    .map_or("", |lane| lane.tone)
}
