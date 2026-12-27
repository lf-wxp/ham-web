//! 页面文案映射：把 core 的摘词与稳定键接到三语词条，并派生页头计数、面板口径与读数带小注。
//!
//! 摘词（核心概念短键、步骤标签与读法键、SOLT 四件套、复校触发、对象通道图例）在 core 里
//! 以中文派生值保存；这里的映射表把它们一一对到 `knowledge.vna-*` 词条，单测保证每条摘词
//! 都能命中，且中文界面下词条取值与 core 摘词逐字一致。

use ham_web_core::vna::{
  VNA_CONCEPT_META, VNA_CONCEPTS, VNA_SOLT, VNA_STEP_META, VNA_STEPS, VNA_USE_META, VNA_USES,
  vna_cal_item_count, vna_param_count, vna_procedure_indices, vna_screen_concept_count,
  vna_segment_count,
};

use crate::i18n::{t, tp};

/// 页头计数：`5 概念`（复用 `knowledge.mdm-concept-count`）。
pub(super) fn concept_count_text() -> String {
  let count = VNA_CONCEPTS.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数：`5 流程`。
pub(super) fn step_count_text() -> String {
  let count = VNA_STEPS.len();
  tp("knowledge.vna-count-steps", count, &[&count.to_string()])
}

/// 页头计数：`5 对象`。
pub(super) fn use_count_text() -> String {
  let count = VNA_USES.len();
  tp("knowledge.vna-count-uses", count, &[&count.to_string()])
}

/// 页头计数：`35 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = vna_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`4 条概念 · 2 项 S 参数`（只数 01 参数屏承载的四条，05 校准在 02）。
pub(super) fn params_meta_text() -> String {
  let concepts = vna_screen_concept_count();
  let params = vna_param_count();
  tp(
    "knowledge.vna-params-meta",
    concepts,
    &[&concepts.to_string(), &params.to_string()],
  )
}

/// 02 面板口径：`2 条 · SOLT 四件套`。
pub(super) fn cal_meta_text() -> String {
  let count = vna_cal_item_count();
  tp("knowledge.vna-cal-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`4 步 · 4 张示意图`。
pub(super) fn proc_meta_text() -> String {
  let steps = vna_procedure_indices().len();
  tp(
    "knowledge.vna-proc-meta",
    steps,
    &[&steps.to_string(), &steps.to_string()],
  )
}

/// 04 面板口径：`5 行 × 3 字段`。
pub(super) fn duts_meta_text() -> String {
  let rows = VNA_USES.len();
  tp("knowledge.vna-duts-meta", rows, &[&rows.to_string()])
}

/// 核心概念读法键（按 `VnaConceptMeta::slot`）。
pub(super) fn concept_short_key(slot: &str) -> &'static str {
  match slot {
    "instrument" => "knowledge.vna-concept-instrument-key",
    "s11" => "knowledge.vna-concept-s11-key",
    "s21" => "knowledge.vna-word-gain-loss",
    "rl" => "knowledge.vna-concept-rl-key",
    _ => "knowledge.vna-concept-cal-key",
  }
}

/// 测量步骤的通道标签（按 `VnaStepMeta::slot`）。
pub(super) fn step_tag_key(slot: &str) -> &'static str {
  match slot {
    "cal" => "knowledge.vna-step-cal-tag",
    "antenna" => "knowledge.vna-step-antenna-tag",
    "filter" => "knowledge.vna-step-filter-tag",
    "feedline" => "knowledge.vna-step-feedline-tag",
    _ => "knowledge.vna-step-read-tag",
  }
}

/// 测量步骤的读法键（按 `VnaStepMeta::slot`）。
pub(super) fn step_short_key(slot: &str) -> &'static str {
  match slot {
    "cal" => "knowledge.vna-step-cal-short",
    "antenna" => "knowledge.vna-step-antenna-short",
    "filter" => "knowledge.vna-step-filter-short",
    "feedline" => "knowledge.vna-step-feedline-short",
    _ => "knowledge.vna-step-read-short",
  }
}

/// 读数带流程小注里的步骤短名（按 `VnaStepMeta::slot`）。
pub(super) fn step_word_key(slot: &str) -> &'static str {
  match slot {
    "cal" => "knowledge.vna-word-calibrate",
    "antenna" => "log.antenna",
    "filter" => "knowledge.vna-step-word-filter",
    "feedline" => "knowledge.fl-chain-feedline",
    _ => "knowledge.anz-read-label",
  }
}

/// SOLT 四件套的中文名（按 `VnaSoltMeta::key`；`短路` / `开路` 复用既有词条，
/// 与 `tools` 的短截线类型同源）。
pub(super) fn solt_word_key(key: &str) -> &'static str {
  match key {
    "short" => "tools.stub-match-short",
    "open" => "tools.stub-match-open",
    "load" => "knowledge.vna-solt-load",
    _ => "knowledge.vna-solt-thru",
  }
}

/// 复校触发的条件词（按 `VnaRecalMeta::key`）。
pub(super) fn recal_word_key(key: &str) -> &'static str {
  match key {
    "warmup" => "knowledge.vna-recal-warmup",
    "frequency" => "knowledge.vna-recal-frequency",
    _ => "knowledge.vna-recal-cable",
  }
}

/// 复校触发的动作词（预热后「校准」，改频率范围 / 线缆后「重新校准」）。
pub(super) fn recal_action_key(key: &str) -> &'static str {
  match key {
    "warmup" => "knowledge.vna-word-calibrate",
    _ => "knowledge.vna-word-recalibrate",
  }
}

/// S 参数短词（`S11` 反射 / `S21` 传输）。
pub(super) fn param_word_key(slot: &str) -> &'static str {
  match slot {
    "s11" => "knowledge.vna-word-reflect",
    _ => "knowledge.vna-word-transmit",
  }
}

/// 读数带第 1 格小注：`S11 反射 / S21 传输`。
pub(super) fn readout_params_sub() -> String {
  VNA_CONCEPT_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.slot == "s11" || meta.slot == "s21")
    .map(|(index, meta)| format!("{} {}", VNA_CONCEPTS[index].0, t(param_word_key(meta.slot))))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数带第 2 格小注：`短路/开路/负载/直通`。
pub(super) fn readout_standards_sub() -> String {
  VNA_SOLT
    .iter()
    .map(|solt| t(solt_word_key(solt.key)))
    .collect::<Vec<_>>()
    .join("/")
}

/// 读数带第 3 格小注：`校准 → 天线 → 滤波器 → 馈线 → 读数`。
pub(super) fn readout_steps_sub() -> String {
  VNA_STEP_META
    .iter()
    .map(|meta| t(step_word_key(meta.slot)))
    .collect::<Vec<_>>()
    .join(" → ")
}

/// 读数带里的对象短名（按 `VnaUseMeta::key`）。
pub(super) fn use_word_key(key: &str) -> &'static str {
  match key {
    "antenna" => "log.antenna",
    "filter" => "knowledge.vna-step-word-filter",
    "feedline" => "knowledge.fl-chain-feedline",
    "amp" => "knowledge.vna-step-word-amp",
    _ => "knowledge.fl-chain-balun",
  }
}

/// 读数带第 4 格小注：`天线 / 滤波器 / 馈线 / 放大器 / 巴伦`。
pub(super) fn readout_uses_sub() -> String {
  VNA_USE_META
    .iter()
    .map(|meta| t(use_word_key(meta.key)))
    .collect::<Vec<_>>()
    .join(" / ")
}
