//! 页面文案映射：把 core 的分组 / 噪声标签 / 场景 / 摘词接到三语词条，
//! 并派生页头计数、面板口径与读数小注。
//!
//! 分组名、分组提示、噪声标签、场景与摘词在 core 里以中文派生值保存；这里的映射表把它们
//! 一一对到词条，单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::receiver::{
  NOISE_BASICS, RECEIVER_METRICS, RECEIVER_TIPS, receiver_group_count, receiver_segment_count,
};

use crate::i18n::{t, tf, tp};

/// 页头计数 1：`6 项指标`。
pub(super) fn metric_count_text() -> String {
  let count = RECEIVER_METRICS.len();
  tp("knowledge.rcv-count-metrics", count, &[&count.to_string()])
}

/// 页头计数 2：`7 条噪声基础`。
pub(super) fn noise_count_text() -> String {
  let count = NOISE_BASICS.len();
  tp("knowledge.rcv-count-noise", count, &[&count.to_string()])
}

/// 页头计数 3：`4 条改善要点`。
pub(super) fn tip_count_text() -> String {
  let count = RECEIVER_TIPS.len();
  tp("knowledge.rcv-count-tips", count, &[&count.to_string()])
}

/// 页头计数 4：`36 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = receiver_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 页头导语：指标、噪声基础与要点的数量都由源表长度派生。
pub(super) fn intro_text() -> String {
  let metrics = RECEIVER_METRICS.len().to_string();
  let noise = NOISE_BASICS.len().to_string();
  let tips = RECEIVER_TIPS.len().to_string();
  tf("knowledge.rcv-intro", &[&metrics, &noise, &tips])
}

/// 01 面板口径：`6 项 · 3 核心 + 3 失真与假响应`。
pub(super) fn spec_meta_text() -> String {
  let count = RECEIVER_METRICS.len();
  let core = receiver_group_count("core").to_string();
  let spur = receiver_group_count("spur").to_string();
  tp(
    "knowledge.rcv-spec-meta",
    count,
    &[&count.to_string(), &core, &spur],
  )
}

/// 01 面板说明：由指标数派生开头数量。
pub(super) fn spec_intro_text() -> String {
  let count = RECEIVER_METRICS.len();
  tp("knowledge.rcv-spec-intro", count, &[&count.to_string()])
}

/// 分组条数：`3 项`（复用既有通用计数词条，不重复新增中文释义）。
pub(super) fn group_count_text(group: &str) -> String {
  let count = receiver_group_count(group);
  tp(
    "learning.exam-schedule-count-checks",
    count,
    &[&count.to_string()],
  )
}

/// 02 面板口径：`7 条 · 物理极限 → 可辨门限 → 级联`。
pub(super) fn noise_meta_text() -> String {
  let count = NOISE_BASICS.len();
  tp("knowledge.rcv-noise-meta", count, &[&count.to_string()])
}

/// 02 面板说明：由噪声条数派生开头数量。
pub(super) fn noise_intro_text() -> String {
  let count = NOISE_BASICS.len();
  tp("knowledge.rcv-noise-intro", count, &[&count.to_string()])
}

/// 03 面板口径：`4 条`（复用 `exam.formula-item-count`）。
pub(super) fn adjust_meta_text() -> String {
  let count = RECEIVER_TIPS.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 03 面板说明：由要点数派生开头数量。
pub(super) fn adjust_intro_text() -> String {
  let count = RECEIVER_TIPS.len();
  tp("knowledge.rcv-adjust-intro", count, &[&count.to_string()])
}

/// 读数小注 1：`3 核心 + 3 失真与假响应`。
pub(super) fn readout_metrics_sub() -> String {
  let core = receiver_group_count("core").to_string();
  let spur = receiver_group_count("spur").to_string();
  tf("knowledge.rcv-readout-metrics-sub", &[&core, &spur])
}

/// 读数小注 2：`物理极限 → 可辨门限 → 级联`。
pub(super) fn readout_noise_sub() -> String {
  t("knowledge.rcv-readout-noise-sub")
}

/// 读数小注 3：`优先 → preamp → 窄带 → 陷波`。
pub(super) fn readout_tips_sub() -> String {
  t("knowledge.rcv-readout-tips-sub")
}

/// 读数小注 4：`6 × 3 + 7 × 2 + 4`（复用 `/transceiver` 的通用字段公式词条，
/// 避免中文释义重复；字段数由源表长度派生）。
pub(super) fn readout_strings_sub() -> String {
  let metrics = RECEIVER_METRICS.len().to_string();
  let noise = NOISE_BASICS.len().to_string();
  let tips = RECEIVER_TIPS.len().to_string();
  tf(
    "knowledge.trx-readout-strings-sub",
    &[&metrics, &noise, &tips],
  )
}

/// 分组名（core 派生中文）→ 三语词条键。
pub(super) const GROUP_NAME_ENTRIES: [(&str, &str); 2] = [
  ("核心三项", "knowledge.rcv-group-core"),
  ("失真与假响应", "knowledge.rcv-group-spur"),
];

/// 分组提示（core 派生中文）→ 三语词条键。
pub(super) const GROUP_HINT_ENTRIES: [(&str, &str); 2] = [
  (
    "优先关注：灵敏度 / 选择性 / 动态范围",
    "knowledge.rcv-hint-core",
  ),
  (
    "强信号下才显形：互调 / 压制 / 镜像",
    "knowledge.rcv-hint-spur",
  ),
];

/// 噪声读法标签（core 派生中文）→ 三语词条键。
pub(super) const NOISE_TAG_ENTRIES: [(&str, &str); 7] = [
  ("物理极限", "knowledge.rcv-noise-tag-limit"),
  ("器件参数", "knowledge.rcv-noise-tag-device"),
  ("可辨门限", "knowledge.rcv-noise-tag-threshold"),
  ("带宽换算", "knowledge.rcv-noise-tag-bandwidth"),
  ("典型值", "knowledge.rcv-noise-tag-typical"),
  ("等效表述", "knowledge.rcv-noise-tag-equivalent"),
  ("级联计算", "knowledge.rcv-noise-tag-cascade"),
];

/// 调整卡场景（core 派生中文）→ 三语词条键；`弱信号` 复用既有词条。
pub(super) const SCENE_ENTRIES: [(&str, &str); 4] = [
  ("常态接收", "knowledge.rcv-scene-always"),
  ("弱信号", "knowledge.rt-family-weak"),
  ("CW / 数据", "knowledge.rcv-scene-cw"),
  ("本地强干扰", "knowledge.rcv-scene-qrm"),
];

/// 调整卡动作标签（core 派生中文）→ 三语词条键；`动作` 复用既有词条。
pub(super) const ACTION_LABEL_ENTRIES: [(&str, &str); 2] = [
  ("先看", "knowledge.rcv-tip-label-pick"),
  ("动作", "knowledge.mdt-role-action"),
];

/// 调整卡动作（core 派生中文）→ 三语词条键。
pub(super) const ACTION_ENTRIES: [(&str, &str); 4] = [
  (
    "灵敏度 · 选择性 · 动态范围",
    "knowledge.rcv-tip-action-pick",
  ),
  (
    "开启前置放大器（preamp）",
    "knowledge.rcv-tip-action-preamp",
  ),
  ("窄带滤波器", "knowledge.rcv-tip-action-narrow"),
  ("陷波器 / 适当衰减", "knowledge.rcv-tip-action-notch"),
];

/// 调整卡代价 / 目的标签（core 派生中文）→ 三语词条键。
pub(super) const KEY_LABEL_ENTRIES: [(&str, &str); 4] = [
  ("而不是", "knowledge.rcv-tip-label-not"),
  ("代价", "knowledge.rcv-tip-label-cost"),
  ("收益", "knowledge.rcv-tip-label-gain"),
  ("目的", "knowledge.rcv-tip-label-goal"),
];

/// 调整卡代价 / 目的（core 派生中文）→ 三语词条键。
pub(super) const RESULT_ENTRIES: [(&str, &str); 4] = [
  ("只看发射功率", "knowledge.rcv-tip-key-not-power"),
  ("会降低动态范围", "knowledge.rcv-tip-key-cost"),
  ("弱信号可辨度", "knowledge.rcv-tip-key-gain"),
  ("保护前端不过载", "knowledge.rcv-tip-key-goal"),
];

/// 分组名词条键；未知组名回落到「失真与假响应」。
pub(super) fn group_name_key(name: &str) -> &'static str {
  GROUP_NAME_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == name).then_some(*key))
    .unwrap_or("knowledge.rcv-group-spur")
}

/// 分组提示词条键；未知提示回落到第二组提示。
pub(super) fn group_hint_key(hint: &str) -> &'static str {
  GROUP_HINT_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == hint).then_some(*key))
    .unwrap_or("knowledge.rcv-hint-spur")
}

/// 噪声标签词条键；未知标签回落到「级联计算」。
pub(super) fn noise_tag_key(tag: &str) -> &'static str {
  NOISE_TAG_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == tag).then_some(*key))
    .unwrap_or("knowledge.rcv-noise-tag-cascade")
}

/// 场景词条键；未知场景回落到「本地强干扰」。
pub(super) fn scene_key(scene: &str) -> &'static str {
  SCENE_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == scene).then_some(*key))
    .unwrap_or("knowledge.rcv-scene-qrm")
}

/// 动作标签词条键；未知标签回落到「动作」。
pub(super) fn action_label_key(label: &str) -> &'static str {
  ACTION_LABEL_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == label).then_some(*key))
    .unwrap_or("knowledge.mdt-role-action")
}

/// 动作词条键；未知动作回落到「陷波器 / 适当衰减」。
pub(super) fn action_key(action: &str) -> &'static str {
  ACTION_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == action).then_some(*key))
    .unwrap_or("knowledge.rcv-tip-action-notch")
}

/// 代价 / 目的标签词条键；未知标签回落到「目的」。
pub(super) fn key_label_key(label: &str) -> &'static str {
  KEY_LABEL_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == label).then_some(*key))
    .unwrap_or("knowledge.rcv-tip-label-goal")
}

/// 代价 / 目的词条键；未知值回落到「保护前端不过载」。
pub(super) fn result_key(result: &str) -> &'static str {
  RESULT_ENTRIES
    .iter()
    .find_map(|(value, key)| (*value == result).then_some(*key))
    .unwrap_or("knowledge.rcv-tip-key-goal")
}
