//! 页面文案：计数、面板口径、模型名与读法键。
//!
//! 计数全部由 `ham_web_core::practical_antennas` 的数组长度与派生函数给出；
//! 正文原文仍走知识库词典（`kt_tracked`）。模板 id 与领域符号不翻译。

use ham_web_core::practical_antennas::{
  PRACTICAL_INVV_OHMS, PRACTICAL_LANES, PRACTICAL_NOTES, PRACTICAL_ROWS, PRACTICAL_TIPS_META,
  practical_model_count, practical_model_name, practical_segment_count,
};

use crate::i18n::{pair, t, tf, tp};

/// 页头计数：`4 概念`。
pub(super) fn concept_count_text() -> String {
  let count = PRACTICAL_NOTES.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数：`5 方案`。
pub(super) fn plan_count_text() -> String {
  let count = PRACTICAL_ROWS.len();
  tp("knowledge.pt-plan-count", count, &[&count.to_string()])
}

/// 页头计数：`2 模型`。
pub(super) fn model_count_text() -> String {
  let count = practical_model_count();
  tp("knowledge.pt-model-count", count, &[&count.to_string()])
}

/// 页头计数：`27 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = practical_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 选型盘头部：`4 场景 · 5 候选`。
pub(super) fn figure_meta_text() -> String {
  let lanes = PRACTICAL_LANES.len();
  let rows = PRACTICAL_ROWS.len();
  pair(
    &tp("knowledge.pt-lane-count", lanes, &[&lanes.to_string()]),
    &tp("knowledge.pt-candidate-count", rows, &[&rows.to_string()]),
  )
}

/// 读数带第 2 格小注：`4 条场景车道归拢`。
pub(super) fn readout_rows_sub_text() -> String {
  let lanes = PRACTICAL_LANES.len().to_string();
  tf("knowledge.pt-readout-rows-sub", &[&lanes])
}

/// 读数带第 3 格小注：`2/5 挂 .nec 模板`。
pub(super) fn readout_models_sub_text() -> String {
  let models = practical_model_count();
  let rows = PRACTICAL_ROWS.len();
  tf(
    "knowledge.pt-readout-models-sub",
    &[&models.to_string(), &rows.to_string()],
  )
}

/// 读数带第 4 格小注：`发射侧 2 · 接收侧 2`。
pub(super) fn readout_tips_sub_text() -> String {
  let tx = tip_group_count("tx").to_string();
  let rx = tip_group_count("rx").to_string();
  tf("knowledge.pt-readout-tips-sub", &[&tx, &rx])
}

/// 01 面板口径：`5 种 · 3 字段 + 模型 · 2/5 可加载`。
pub(super) fn shortlist_meta_text() -> String {
  let rows = PRACTICAL_ROWS.len();
  let models = practical_model_count();
  let row_count = tp("knowledge.dm-kind-count", rows, &[&rows.to_string()]);
  let loadable = tf(
    "knowledge.pt-shortlist-loadable",
    &[&models.to_string(), &rows.to_string()],
  );
  pair(
    &pair(&row_count, &t("knowledge.pt-shortlist-fields")),
    &loadable,
  )
}

/// 02 面板口径：`4 条 · 4 图`（每条概念各带一张读图）。
pub(super) fn notes_meta_text() -> String {
  let notes = PRACTICAL_NOTES.len();
  let figures = notes;
  pair(
    &tp("exam.formula-item-count", notes, &[&notes.to_string()]),
    &tp(
      "knowledge.pt-figure-count",
      figures,
      &[&figures.to_string()],
    ),
  )
}

/// 03 面板口径：`4 条 · 发射侧 2 + 接收侧 2`。
pub(super) fn tips_meta_text() -> String {
  let tips = PRACTICAL_TIPS_META.len();
  let tx = tip_group_count("tx");
  let rx = tip_group_count("rx");
  tf(
    "knowledge.pt-tips-meta",
    &[&tips.to_string(), &tx.to_string(), &rx.to_string()],
  )
}

/// 要点分组的条数（按 `group` 统计，不写死）。
pub(super) fn tip_group_count(group: &str) -> usize {
  PRACTICAL_TIPS_META
    .iter()
    .filter(|tip| tip.group == group)
    .count()
}

/// 要点分组头左侧的标题词条键。未登记的分组返回 `None`，避免误用接收组文案。
pub(super) fn group_title_key(group: &str) -> Option<&'static str> {
  match group {
    "tx" => Some("knowledge.pt-group-tx"),
    "rx" => Some("knowledge.pt-group-rx"),
    _ => None,
  }
}

/// 要点分组头右侧：`2 条 · F1–F2`（编号范围由该组的首尾条目派生）。
pub(super) fn group_meta_text(group: &str) -> String {
  let items: Vec<_> = PRACTICAL_TIPS_META
    .iter()
    .filter(|tip| tip.group == group)
    .collect();
  let range = match (items.first(), items.last()) {
    (Some(first), Some(last)) => format!("{}–{}", first.no, last.no),
    _ => String::new(),
  };
  tf(
    "knowledge.pt-group-meta",
    &[&items.len().to_string(), &range],
  )
}

/// 场景车道的标题词条键。未登记的车道返回 `None`，避免误用便携车道文案。
pub(super) fn lane_label_key(key: &str) -> Option<&'static str> {
  match key {
    "portable" => Some("knowledge.pt-lane-portable"),
    "balcony" => Some("knowledge.pt-lane-balcony"),
    "lowband" => Some("knowledge.pt-lane-lowband"),
    "field" => Some("knowledge.pt-lane-field"),
    _ => None,
  }
}

/// 场景车道的副行词条键。未登记的车道返回 `None`，避免误用便携车道文案。
pub(super) fn lane_note_key(key: &str) -> Option<&'static str> {
  match key {
    "portable" => Some("knowledge.pt-lane-portable-note"),
    "balcony" => Some("knowledge.pt-lane-balcony-note"),
    "lowband" => Some("knowledge.pt-lane-lowband-note"),
    "field" => Some("knowledge.pt-lane-field-note"),
    _ => None,
  }
}

/// 4 条原理注记的英文小标（顺序与 `PRACTICAL_NOTES` 一致）。
pub(super) const NOTE_EN_KEYS: [&str; 4] = [
  "knowledge.pt-note-efhw-en",
  "knowledge.pt-note-loop-en",
  "knowledge.pt-note-rx-en",
  "knowledge.pt-note-invv-en",
];

/// 4 条原理注记的侧标签（顺序与 `PRACTICAL_NOTES` 一致）。
pub(super) const NOTE_TAG_KEYS: [&str; 4] = [
  "knowledge.pt-tag-efhw",
  "knowledge.pt-tag-loop",
  "knowledge.pt-tag-rx",
  "knowledge.pt-tag-invv",
];

/// 4 条原理注记的胶囊（顺序与 `PRACTICAL_NOTES` 一致）。
pub(super) const NOTE_CHIPS: [&[&str]; 4] = [
  &[
    "knowledge.pt-chip-not-balun",
    "knowledge.pt-chip-choke",
    "knowledge.pt-chip-counterpoise",
  ],
  &[
    "knowledge.pt-chip-compact",
    "knowledge.pt-chip-high-q",
    "knowledge.pt-chip-balcony-roof",
    "knowledge.pt-chip-low-noise-rx",
  ],
  &[
    "knowledge.pt-chip-lowband-dx",
    "knowledge.pt-chip-low-noise-rx",
  ],
  &["knowledge.pt-chip-50ohm-feed", "knowledge.pt-chip-pattern"],
];

/// 倒 V 三条阻抗条的名称键（顺序与 `PRACTICAL_INVV_OHMS` 一致）。
pub(super) const BAR_LABEL_KEYS: [&str; 3] = [
  "knowledge.pt-bar-90",
  "knowledge.pt-bar-120",
  "tools.nec-horizontal-dipole",
];

/// 4 条要点的标题词条键（顺序与 `PRACTICAL_TIPS_META` 一致）。
pub(super) const TIP_TITLE_KEYS: [&str; 4] = [
  "knowledge.pt-tip-1-title",
  "knowledge.pt-tip-2-title",
  "knowledge.pt-tip-3-title",
  "knowledge.pt-tip-4-title",
];

/// 4 条要点的侧标签（顺序与 `PRACTICAL_TIPS_META` 一致）。
pub(super) const TIP_TAG_KEYS: [&str; 4] = [
  "knowledge.pt-tip-tag-match",
  "knowledge.pt-tip-tag-hv",
  "knowledge.pt-tip-tag-rx",
  "knowledge.pt-tip-tag-lowband",
];

/// 4 条要点的胶囊（顺序与 `PRACTICAL_TIPS_META` 一致）。
pub(super) const TIP_CHIPS: [&[&str]; 4] = [
  &["knowledge.pt-chip-ratio", "knowledge.pt-chip-far-end"],
  &["knowledge.pt-chip-rating", "knowledge.pt-chip-dont-touch"],
  &[
    "knowledge.pt-chip-rx-only",
    "knowledge.pt-chip-separate",
    "knowledge.pt-chip-snr",
  ],
  &[
    "knowledge.pt-chip-lowband-listen",
    "knowledge.pt-chip-beats-preamp",
  ],
];

const _: () = assert!(BAR_LABEL_KEYS.len() == PRACTICAL_INVV_OHMS.len());
const _: () = assert!(NOTE_EN_KEYS.len() == PRACTICAL_NOTES.len());
const _: () = assert!(NOTE_TAG_KEYS.len() == PRACTICAL_NOTES.len());
const _: () = assert!(NOTE_CHIPS.len() == PRACTICAL_NOTES.len());
const _: () = assert!(TIP_TITLE_KEYS.len() == PRACTICAL_TIPS_META.len());
const _: () = assert!(TIP_TAG_KEYS.len() == PRACTICAL_TIPS_META.len());
const _: () = assert!(TIP_CHIPS.len() == PRACTICAL_TIPS_META.len());

/// 求解器侧模型名的词条键（中文原文与 `nec_templates` 的 name 逐字一致，单测钉住）。
/// 未登记的模板返回 `None`，由 [`model_name_text`] 回退到求解器侧原文或模板 id。
pub(super) fn model_name_key(template: &str) -> Option<&'static str> {
  match template {
    "efhw-40m" => Some("knowledge.pt-model-efhw"),
    "inverted-v-14mhz" => Some("knowledge.pt-model-invv"),
    _ => None,
  }
}

/// 模型列上的求解器侧名称：已登记模板走三语词条，否则回退求解器侧原文或模板 id。
pub(super) fn model_name_text(template: &str) -> String {
  if let Some(key) = model_name_key(template) {
    return t(key);
  }
  practical_model_name(template)
    .map(crate::data::core_text_tracked)
    .unwrap_or_else(|| template.to_owned())
}
