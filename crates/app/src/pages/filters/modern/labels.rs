//! 页面文案映射：把 core 的分组 / 曲线读法 / 场景与摘词接到三语词条，并派生页头计数、
//! 面板口径与读数带小注。
//!
//! 短名、曲线读法、摘词、组名、场景与「要防」在 core 里以中文派生值保存；这里的映射表
//! 把它们一一对到 `knowledge.flt-*` 词条（能复用既有词条的复用），单测保证每条中文
//! 词条与 core 摘词逐字一致。

use ham_web_core::filters::{
  FILTER_SELECT_META, FILTER_TIPS, FILTER_TYPES, filter_covered_indices, filter_group_count,
  filter_segment_count,
};
use ham_web_core::related::RELATED;
use ham_web_core::topic_quiz::TOPIC_QUIZ_SIZE;

use crate::i18n::{t, tp};

/// 页头计数：`6 器件`（复用 `knowledge.fl-count-devices`）。
pub(super) fn type_count_text() -> String {
  let count = FILTER_TYPES.len();
  tp("knowledge.fl-count-devices", count, &[&count.to_string()])
}

/// 页头计数：`4 条选型`。
pub(super) fn tip_count_text() -> String {
  let count = FILTER_TIPS.len();
  tp("knowledge.flt-count-tips", count, &[&count.to_string()])
}

/// 页头计数：`22 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = filter_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`6 种 · 3 频率门 + 3 专用`。
pub(super) fn atlas_meta_text() -> String {
  let types = FILTER_TYPES.len();
  let gates = filter_group_count("gate");
  let special = filter_group_count("special");
  tp(
    "knowledge.flt-atlas-meta",
    types,
    &[&types.to_string(), &gates.to_string(), &special.to_string()],
  )
}

/// 02 面板口径：`4 条`（复用 `exam.formula-item-count`）。
pub(super) fn selection_meta_text() -> String {
  let tips = FILTER_TIPS.len();
  tp("exam.formula-item-count", tips, &[&tips.to_string()])
}

/// 组头计数：`3 种`（复用 `knowledge.dm-kind-count`）。
pub(super) fn group_count_text(count: usize) -> String {
  tp("knowledge.dm-kind-count", count, &[&count.to_string()])
}

/// 读数带第 1 格小注：`3 频率门 · 3 专用`。
pub(super) fn readout_types_sub() -> String {
  let gates = filter_group_count("gate");
  let special = filter_group_count("special");
  tp(
    "knowledge.flt-readout-types-sub",
    gates,
    &[&gates.to_string(), &special.to_string()],
  )
}

/// 读数带第 2 格小注：四个场景名（按 core 顺序）。
pub(super) fn readout_tips_sub() -> String {
  (0..FILTER_SELECT_META.len())
    .map(|index| t(scene_key(index)))
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 读数带第 3 格小注：`6 × 3 + 4`。
pub(super) fn readout_source_sub() -> String {
  let types = FILTER_TYPES.len();
  let tips = FILTER_TIPS.len();
  tp(
    "knowledge.flt-readout-source-sub",
    types,
    &[&types.to_string(), &tips.to_string()],
  )
}

/// 相关主题条数：`core::related::RELATED` 为本页登记的目标数。
pub(super) fn related_count() -> usize {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/filters")
    .map_or(0, |(_, items)| items.len())
}

/// 读数带第 4 格数值：自测题数 + 相关主题条数。
pub(super) fn shell_item_count() -> usize {
  TOPIC_QUIZ_SIZE + related_count()
}

/// 读数带第 4 格小注：`自测 3 题 · 相关主题 3 条`。
pub(super) fn readout_shell_sub() -> String {
  let related = related_count();
  tp(
    "knowledge.flt-readout-shell-sub",
    TOPIC_QUIZ_SIZE,
    &[&TOPIC_QUIZ_SIZE.to_string(), &related.to_string()],
  )
}

/// 没有被四条选用要点点名的器件下标（按 [`FILTER_TYPES`] 源顺序）。
pub(super) fn uncovered_indices() -> Vec<usize> {
  let covered = filter_covered_indices();
  (0..FILTER_TYPES.len())
    .filter(|index| !covered.contains(index))
    .collect()
}

/// 覆盖条底注：未点名的器件名 + 读者向说明。
pub(super) fn cover_foot_text() -> String {
  let uncovered = uncovered_indices();
  let names = uncovered
    .iter()
    .map(|&index| crate::data::kt_tracked(FILTER_TYPES[index].0))
    .collect::<Vec<_>>()
    .join(&t("knowledge.qcode-alias-sep"));
  tp("knowledge.flt-cover-foot", uncovered.len(), &[&names])
}

/// 覆盖条每枚 chip 的无障碍名：器件名（未点亮时补「四条要点未点名」）。
pub(super) fn cover_chip_aria(index: usize, lit: bool) -> String {
  let name = crate::data::kt_tracked(FILTER_TYPES[index].0);
  if lit {
    name
  } else {
    format!("{name}{}", t("knowledge.flt-cover-unlit"))
  }
}

/// 分组名称词条键（按 `FilterTypeGroup::key`）。
pub(super) fn group_name_key(key: &str) -> &'static str {
  match key {
    "gate" => "knowledge.flt-group-gate",
    _ => "knowledge.flt-group-special",
  }
}

/// 分组提示词条键（按 `FilterTypeGroup::key`）。
pub(super) fn group_hint_key(key: &str) -> &'static str {
  match key {
    "gate" => "knowledge.flt-group-gate-hint",
    _ => "knowledge.flt-group-special-hint",
  }
}

/// 器件短名词条键（按 `FilterTypeMeta::kind`）。
pub(super) fn short_key(kind: &str) -> &'static str {
  match kind {
    "lpf" => "knowledge.low-pass",
    "hpf" => "knowledge.high-pass",
    "bpf" => "knowledge.band-pass",
    "notch" => "knowledge.flt-short-notch",
    "duplex" => "knowledge.flt-short-duplex",
    _ => "knowledge.flt-short-crystal",
  }
}

/// 曲线读法词条键（按 `FilterTypeMeta::kind`）。
pub(super) fn curve_key(kind: &str) -> &'static str {
  match kind {
    "lpf" => "knowledge.flt-key-lpf",
    "hpf" => "knowledge.flt-key-hpf",
    "bpf" => "knowledge.flt-key-bpf",
    "notch" => "knowledge.flt-key-notch",
    "duplex" => "knowledge.flt-key-duplex",
    _ => "knowledge.flt-key-crystal",
  }
}

/// 原文摘词词条键（按 `FilterTypeMeta::kind` 与摘词序号）。
pub(super) fn chip_key(kind: &str, chip_index: usize) -> &'static str {
  match (kind, chip_index) {
    ("lpf", 0) => "knowledge.flt-chip-lpf-1",
    ("lpf", 1) => "knowledge.flt-chip-lpf-2",
    ("hpf", 0) => "knowledge.flt-chip-hpf-1",
    ("hpf", 1) => "knowledge.flt-chip-hpf-2",
    ("bpf", 0) => "knowledge.flt-chip-bpf-1",
    ("bpf", 1) => "knowledge.flt-chip-bpf-2",
    ("notch", 0) => "knowledge.flt-chip-notch-1",
    ("notch", 1) => "knowledge.flt-chip-notch-2",
    ("duplex", 0) => "knowledge.flt-chip-duplex-1",
    ("duplex", 1) => "knowledge.flt-chip-duplex-2",
    ("crystal", 0) => "knowledge.flt-chip-crystal-1",
    ("crystal", 1) => "knowledge.flt-chip-crystal-2",
    _ => "",
  }
}

/// 场景名词条键（按 `FILTER_SELECT_META` 下标）。
pub(super) fn scene_key(index: usize) -> &'static str {
  match index {
    0 => "knowledge.flt-scene-tx",
    1 => "knowledge.flt-scene-contest",
    2 => "knowledge.flt-scene-repeater",
    _ => "knowledge.flt-scene-rx",
  }
}

/// 「要防」词条键（按 `FILTER_SELECT_META` 下标）。
pub(super) fn guard_key(index: usize) -> &'static str {
  match index {
    0 => "knowledge.flt-guard-tx",
    1 => "knowledge.flt-guard-contest",
    2 => "knowledge.flt-guard-repeater",
    _ => "knowledge.flt-guard-rx",
  }
}

/// 选用要点摘词词条键（按要点下标与摘词序号）；同义的场景 / 要防词复用同一词条。
pub(super) fn select_key_key(index: usize, key_index: usize) -> &'static str {
  match (index, key_index) {
    (0, 0) => "knowledge.flt-skey-tx-1",
    (0, 1) => "tools.intermod-kind-harmonic",
    (0, 2) => "knowledge.flt-skey-tx-3",
    (1, 0) => "knowledge.flt-scene-contest",
    (1, 1) => "knowledge.flt-skey-contest-2",
    (1, 2) => "knowledge.flt-guard-contest",
    (2, 0) => "knowledge.flt-skey-repeater-1",
    (2, 1) => "knowledge.flt-skey-repeater-2",
    (3, 0) => "knowledge.flt-guard-rx",
    (3, 1) => "tools.signal-to-noise-ratio",
    _ => "",
  }
}
