//! 页面文案映射：把 core 的链位 / 落点 / 摘词接到三语词条，并派生页头计数、
//! 面板口径、读数小注与双链仪的语义名。
//!
//! 落点、关键行、短名与摘词在 core 里以中文派生值保存；这里的映射表把它们一一对到
//! 词条，单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::transceiver::{
  BUYING_TIPS, RECEIVER_METRICS, TRANSCEIVER_CONCEPTS, TRX_RX_NODES, TRX_TIP_META, TRX_TX_NODES,
  transceiver_segment_count,
};

use crate::i18n::{t, tf, tp};

/// 页头计数 1：`6 项接收指标`。
pub(super) fn metric_count_text() -> String {
  let count = RECEIVER_METRICS.len();
  tp("knowledge.trx-count-metrics", count, &[&count.to_string()])
}

/// 页头计数 2：`4 个核心概念`。
pub(super) fn concept_count_text() -> String {
  let count = TRANSCEIVER_CONCEPTS.len();
  tp("knowledge.trx-count-concepts", count, &[&count.to_string()])
}

/// 页头计数 3：`4 条选购要点`。
pub(super) fn tip_count_text() -> String {
  let count = BUYING_TIPS.len();
  tp("knowledge.trx-count-tips", count, &[&count.to_string()])
}

/// 页头计数 4：`30 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = transceiver_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 页头导语：指标、概念与要点的数量都由源表长度派生。
pub(super) fn intro_text() -> String {
  let metrics = RECEIVER_METRICS.len().to_string();
  let concepts = TRANSCEIVER_CONCEPTS.len().to_string();
  let tips = BUYING_TIPS.len().to_string();
  tf("knowledge.trx-intro", &[&metrics, &concepts, &tips])
}

/// 双链仪右上计数：`RX 5 · TX 4`。
pub(super) fn rig_count_text() -> String {
  let rx = TRX_RX_NODES.len().to_string();
  let tx = TRX_TX_NODES.len().to_string();
  tf("knowledge.trx-rig-count", &[&rx, &tx])
}

/// 双链仪的语义名：收端站数、发端站数与共用天线。
pub(super) fn rig_aria_text() -> String {
  let rx = TRX_RX_NODES.len().to_string();
  let tx = TRX_TX_NODES.len().to_string();
  tf("knowledge.trx-rig-aria", &[&rx, &tx])
}

/// 01 面板口径：`6 项 · 含义 / 影响`。
pub(super) fn spec_meta_text() -> String {
  let count = RECEIVER_METRICS.len();
  tp("knowledge.trx-spec-meta", count, &[&count.to_string()])
}

/// 01 面板说明：由指标数派生开头数量。
pub(super) fn spec_intro_text() -> String {
  let count = RECEIVER_METRICS.len();
  tp("knowledge.trx-spec-intro", count, &[&count.to_string()])
}

/// 02 面板口径：`4 个 · RX C1–C2 / TX C3–C4`。
pub(super) fn concepts_meta_text() -> String {
  let count = TRANSCEIVER_CONCEPTS.len();
  tp("knowledge.trx-concepts-meta", count, &[&count.to_string()])
}

/// 02 面板说明：由概念数派生开头数量。
pub(super) fn concepts_intro_text() -> String {
  let count = TRANSCEIVER_CONCEPTS.len();
  tp("knowledge.trx-concepts-intro", count, &[&count.to_string()])
}

/// 03 面板口径：`4 条`（复用 `exam.formula-item-count`）。
pub(super) fn buy_meta_text() -> String {
  let count = BUYING_TIPS.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 03 面板说明：由要点数派生开头数量。
pub(super) fn buy_intro_text() -> String {
  let count = BUYING_TIPS.len();
  tp("knowledge.trx-buy-intro", count, &[&count.to_string()])
}

/// 读数小注 1：`指标 / 含义 / 影响 三字段`。
pub(super) fn readout_metrics_sub() -> String {
  t("knowledge.trx-readout-metrics-sub")
}

/// 读数小注 2：`超外差 / 镜像 / 末级功放 / 驻波保护`。
pub(super) fn readout_concepts_sub() -> String {
  t("knowledge.trx-readout-concepts-sub")
}

/// 读数小注 3：四个短名按核心顺序用 ` → ` 连起来（`用途 → 指标 → 扩展 → 预算`）。
pub(super) fn readout_tips_sub() -> String {
  TRX_TIP_META
    .iter()
    .map(|meta| t(short_key(meta.short)))
    .collect::<Vec<_>>()
    .join(" → ")
}

/// 读数小注 4：`6 × 3 + 4 × 2 + 4`（字段数由源表长度派生）。
pub(super) fn readout_strings_sub() -> String {
  let metrics = RECEIVER_METRICS.len().to_string();
  let concepts = TRANSCEIVER_CONCEPTS.len().to_string();
  let tips = BUYING_TIPS.len().to_string();
  tf(
    "knowledge.trx-readout-strings-sub",
    &[&metrics, &concepts, &tips],
  )
}

/// 双链仪站名（core 派生中文）→ 三语词条键。
///
/// 表外的值只可能来自 core 新增站点：单测逐条核对 `TRX_RX_NODES` / `TRX_TX_NODES`
/// 都已登记，不会静默落到 [`node_label_key`] 的兜底。
pub(super) const NODE_LABEL_ENTRIES: [(&str, &str); 9] = [
  ("解调", "knowledge.trx-node-demod"),
  ("中频", "knowledge.trx-node-if"),
  ("混频", "knowledge.trx-node-mixer"),
  ("镜像", "knowledge.trx-node-image"),
  ("前端", "knowledge.trx-node-frontend"),
  ("话筒", "knowledge.trx-node-mic"),
  ("驱动", "knowledge.trx-node-driver"),
  ("功放", "knowledge.trx-node-pa"),
  ("保护", "knowledge.trx-node-swr"),
];

/// 概念落点（core 派生中文）→ 三语词条键。
pub(super) const STATION_ENTRIES: [(&str, &str); 4] = [
  ("混频 → 中频（IF）", "knowledge.trx-station-super"),
  ("混频前的对称频率", "knowledge.trx-station-mirror"),
  ("发射链 · 末级", "knowledge.trx-station-pa"),
  ("天线口 · 失配检测", "knowledge.trx-station-swr"),
];

/// 概念卡关键行（core 派生中文）→ 三语词条键。
pub(super) const CONCEPT_KEY_ENTRIES: [(&str, &str); 4] = [
  ("混频 → 固定中频", "knowledge.trx-key-super"),
  ("相差一个中频", "knowledge.trx-key-mirror"),
  ("决定输出功率", "knowledge.trx-key-pa"),
  ("失配降功率", "knowledge.trx-key-swr"),
];

/// 决策卡短名（core 派生中文）→ 三语词条键；`用途` / `指标` 复用既有词条。
pub(super) const SHORT_ENTRIES: [(&str, &str); 4] = [
  ("用途", "common.uses"),
  ("指标", "knowledge.metrics"),
  ("扩展", "knowledge.trx-short-expand"),
  ("预算", "knowledge.trx-short-budget"),
];

/// 决策卡关键行（core 派生中文）→ 三语词条键。
pub(super) const TIP_KEY_ENTRIES: [(&str, &str); 4] = [
  ("本地 VHF/UHF · 远距离 DX HF", "knowledge.trx-buy-key-use"),
  ("接收指标 > 发射功率", "knowledge.trx-buy-key-specs"),
  ("天调 · CAT/USB · SDR 频谱", "knowledge.trx-buy-key-expand"),
  ("天线与馈线优先", "knowledge.trx-buy-key-budget"),
];

/// 摘词（core 派生中文）→ 三语词条键。
///
/// `天线` / `馈线` / `VHF / UHF` / `远距离 DX` / `发射功率` 复用既有词条；
/// `发射功率` 在英文侧取 `Power`（同卡片整句已写明 transmit power）。
pub(super) const CHIP_ENTRIES: [(&str, &str); 14] = [
  ("本地通联", "knowledge.trx-chip-local"),
  ("VHF / UHF", "diy.band-vhf-uhf"),
  ("远距离 DX", "knowledge.nvis-trade-far"),
  ("HF", "knowledge.trx-chip-hf"),
  ("灵敏度", "knowledge.trx-chip-sensitivity"),
  ("选择性", "knowledge.trx-chip-selectivity"),
  ("动态范围", "knowledge.trx-chip-dynamic-range"),
  ("发射功率", "home.prop-power"),
  ("内置天调", "knowledge.trx-chip-atu"),
  ("CAT / USB", "knowledge.trx-chip-cat-usb"),
  ("SDR 频谱显示", "knowledge.trx-chip-sdr"),
  ("天线", "log.antenna"),
  ("馈线", "knowledge.fl-chain-feedline"),
  ("比电台更关键", "knowledge.trx-chip-budget"),
];

/// 站名词条键；未知站名回落到「保护」。
pub(super) fn node_label_key(label: &str) -> &'static str {
  NODE_LABEL_ENTRIES
    .iter()
    .find_map(|(name, key)| (*name == label).then_some(*key))
    .unwrap_or("knowledge.trx-node-swr")
}

/// 落点词条键；未知落点回落到「天线口 · 失配检测」。
pub(super) fn station_key(station: &str) -> &'static str {
  STATION_ENTRIES
    .iter()
    .find_map(|(name, key)| (*name == station).then_some(*key))
    .unwrap_or("knowledge.trx-station-swr")
}

/// 关键行词条键；未知关键行回落到「失配降功率」。
pub(super) fn concept_key_key(key: &str) -> &'static str {
  CONCEPT_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.trx-key-swr")
}

/// 短名词条键；未知短名回落到「预算」。
pub(super) fn short_key(short: &str) -> &'static str {
  SHORT_ENTRIES
    .iter()
    .find_map(|(name, key)| (*name == short).then_some(*key))
    .unwrap_or("knowledge.trx-short-budget")
}

/// 要点关键行词条键；未知关键行回落到「天线与馈线优先」。
pub(super) fn tip_key_key(key: &str) -> &'static str {
  TIP_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.trx-buy-key-budget")
}

/// 摘词词条键；未知摘词回落到「比电台更关键」。
pub(super) fn chip_key(chip: &str) -> &'static str {
  CHIP_ENTRIES
    .iter()
    .find_map(|(name, key)| (*name == chip).then_some(*key))
    .unwrap_or("knowledge.trx-chip-budget")
}
