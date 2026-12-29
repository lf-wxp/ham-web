//! 页面文案映射：把 core 的分组 / 链站 / 类别标签 / 边界与摘词接到三语词条，
//! 并派生页头计数、面板口径与读数小注。
//!
//! 分组名、提示、短名、边界、关键行、摘词、站名与类别标签在 core 里以中文派生值保存；
//! 这里的映射表把它们一一对到词条（能复用既有词条的复用），单测保证 core 的每条值都在表里
//! 登记、中文词条与 core 值逐字一致。

use ham_web_core::amplifier::{
  PA_CONCEPTS, PA_TIP_META, PA_TIPS, pa_group_count, pa_segment_count,
};
use ham_web_core::related::RELATED;
use ham_web_core::topic_quiz::TOPIC_QUIZ_SIZE;

use crate::i18n::{t, tf, tp};

/// 页头计数 1：`5 个核心概念`（复用 `/transceiver` 的计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = PA_CONCEPTS.len();
  tp("knowledge.trx-count-concepts", count, &[&count.to_string()])
}

/// 页头计数 2：`4 条使用要点`。
pub(super) fn tip_count_text() -> String {
  let count = PA_TIPS.len();
  tp("knowledge.amp-count-tips", count, &[&count.to_string()])
}

/// 页头计数 3：`14 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = pa_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`5 条 · 2 + 3 分组`。
pub(super) fn concepts_meta_text() -> String {
  let count = PA_CONCEPTS.len();
  let chain = pa_group_count("chain");
  let linear = pa_group_count("linear");
  tp(
    "knowledge.amp-concepts-meta",
    count,
    &[&count.to_string(), &chain.to_string(), &linear.to_string()],
  )
}

/// 01 面板说明：由概念数派生开头数量。
pub(super) fn concepts_intro_text() -> String {
  let count = PA_CONCEPTS.len();
  tp("knowledge.amp-concepts-intro", count, &[&count.to_string()])
}

/// 分组条数：`2 条`（复用 `exam.formula-item-count`）。
pub(super) fn group_count_text(group: &str) -> String {
  let count = pa_group_count(group);
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 02 面板口径：`4 条`（复用 `exam.formula-item-count`）。
pub(super) fn tips_meta_text() -> String {
  let count = PA_TIPS.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 读数小注 1：`末级 · 增益 · 压缩 · IMD · 类别`。
pub(super) fn readout_concepts_sub() -> String {
  t("knowledge.amp-readout-concepts-sub")
}

/// 读数小注 2：四个短名按核心顺序用 ` → ` 连起来（`模式 → 驻波 → 推动 → 散热`）。
pub(super) fn readout_tips_sub() -> String {
  PA_TIP_META
    .iter()
    .map(|meta| t(short_key(meta.short)))
    .collect::<Vec<_>>()
    .join(" → ")
}

/// 读数小注 3：`5 × 2 + 4`（字段数由源表长度派生）。
pub(super) fn readout_strings_sub() -> String {
  let concepts = PA_CONCEPTS.len().to_string();
  let tips = PA_TIPS.len().to_string();
  tf("knowledge.amp-readout-strings-sub", &[&concepts, &tips])
}

/// 相关主题条数：`core::related::RELATED` 为本页登记的目标数。
pub(super) fn related_count() -> usize {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/amplifier")
    .map_or(0, |(_, items)| items.len())
}

/// 读数带第 4 格数值：自测题数 + 相关主题条数。
pub(super) fn shell_item_count() -> usize {
  TOPIC_QUIZ_SIZE + related_count()
}

/// 读数带第 4 格小注：`自测 3 题 · 相关主题 3 条`（复用 `/filters` 词条）。
pub(super) fn readout_shell_sub() -> String {
  let related = related_count();
  tp(
    "knowledge.flt-readout-shell-sub",
    TOPIC_QUIZ_SIZE,
    &[&TOPIC_QUIZ_SIZE.to_string(), &related.to_string()],
  )
}

/// 分组名称词条键（按 `PaGroupMeta::key`）；未知键回落到首组。
pub(super) fn group_name_key(key: &str) -> &'static str {
  match key {
    "linear" => "knowledge.amp-group-linear",
    _ => "knowledge.amp-group-chain",
  }
}

/// 分组提示词条键（按 `PaGroupMeta::key`）；未知键回落到首组。
pub(super) fn group_hint_key(key: &str) -> &'static str {
  match key {
    "linear" => "knowledge.amp-group-linear-hint",
    _ => "knowledge.amp-group-chain-hint",
  }
}

/// 概念卡摘词（core 派生中文）→ 三语词条键。
pub(super) const CONCEPT_KEY_ENTRIES: [(&str, &str); 5] = [
  ("末级 · 发射功率", "knowledge.amp-key-pa"),
  ("输出 ÷ 输入 · dB", "knowledge.amp-key-gain"),
  ("线性工作的上限", "knowledge.amp-key-comp"),
  ("IMD3 越小越好", "knowledge.amp-key-imd"),
  ("线性 ↔ 效率 的取舍", "knowledge.amp-key-class"),
];

/// 概念卡关系图键（core `fig`）→ 读图注词条键。
pub(super) const FIG_NOTE_ENTRIES: [(&str, &str); 5] = [
  ("chain", "knowledge.amp-fig-chain-note"),
  ("gain", "knowledge.amp-fig-gain-note"),
  ("comp", "knowledge.amp-fig-comp-note"),
  ("imd", "knowledge.amp-fig-imd-note"),
  ("class", "knowledge.amp-fig-class-note"),
];

/// 边界卡短名（core 派生中文）→ 三语词条键；`模式` 复用既有词条。
pub(super) const TIP_SHORT_ENTRIES: [(&str, &str); 4] = [
  ("模式", "log.mode"),
  ("驻波", "knowledge.amp-tip-short-swr"),
  ("推动", "knowledge.amp-tip-short-drive"),
  ("散热", "knowledge.amp-tip-short-heat"),
];

/// 边界卡边界名（core 派生中文）→ 三语词条键。
pub(super) const TIP_GUARD_ENTRIES: [(&str, &str); 4] = [
  ("信号边界", "knowledge.amp-tip-guard-mode"),
  ("天线边界", "knowledge.amp-tip-guard-swr"),
  ("驱动边界", "knowledge.amp-tip-guard-drive"),
  ("热与电边界", "knowledge.amp-tip-guard-heat"),
];

/// 四道边界条短名（core 派生中文）→ 三语词条键。
pub(super) const TIP_RAIL_ENTRIES: [(&str, &str); 4] = [
  ("信号 · 线性", "knowledge.amp-tip-rail-mode"),
  ("天线 · 匹配", "knowledge.amp-tip-rail-swr"),
  ("驱动 · 不过量", "knowledge.amp-tip-rail-drive"),
  ("热与电 · 余量", "knowledge.amp-tip-rail-heat"),
];

/// 边界卡关键行（core 派生中文）→ 三语词条键。
pub(super) const TIP_KEY_ENTRIES: [(&str, &str); 4] = [
  ("线性不好 → 邻道干扰", "knowledge.amp-tip-key-mode"),
  ("先调天线，再上功率", "knowledge.amp-tip-key-swr"),
  ("推动过大 → 失真与烧毁", "knowledge.amp-tip-key-drive"),
  ("散热与电源都要留余量", "knowledge.amp-tip-key-heat"),
];

/// 摘词（core 派生中文）→ 三语词条键。
///
/// `邻道` / `天线` / `电源` / `余量` 与 `驻波` / `散热`（同边界卡短名）复用既有词条。
pub(super) const CHIP_ENTRIES: [(&str, &str); 14] = [
  ("SSB / 数字模式", "knowledge.amp-chip-ssb"),
  ("频谱扩展", "knowledge.amp-chip-spectrum"),
  ("邻道", "knowledge.rcv-fig-adjacent"),
  ("驻波", "knowledge.amp-tip-short-swr"),
  ("驻波保护", "knowledge.amp-chip-swr-protect"),
  ("天线", "log.antenna"),
  ("推动功率", "knowledge.amp-chip-drive-power"),
  ("过驱动", "knowledge.amp-chip-overdrive"),
  ("失真", "knowledge.amp-chip-distortion"),
  ("烧毁", "knowledge.amp-chip-burnout"),
  ("散热", "knowledge.amp-tip-short-heat"),
  ("电源", "knowledge.pw-node-source"),
  ("长时间", "knowledge.amp-chip-long-run"),
  ("余量", "knowledge.pws-check-key-margin"),
];

/// 链路站名（core 派生中文）→ 三语词条键；`天线` 复用既有词条。
pub(super) const NODE_LABEL_ENTRIES: [(&str, &str); 3] = [
  ("低功率", "knowledge.amp-node-low"),
  ("末级 PA", "knowledge.amp-node-pa"),
  ("天线", "log.antenna"),
];

/// 链路站副名（core 派生中文）→ 三语词条键；`负载` 复用既有词条。
pub(super) const NODE_SUB_ENTRIES: [(&str, &str); 2] = [
  ("RF 输入", "knowledge.amp-node-low-sub"),
  ("负载", "knowledge.vna-solt-load"),
];

/// 类别尺标签（core 派生中文）→ 三语词条键。
pub(super) const CLASS_TAG_ENTRIES: [(&str, &str); 3] = [
  ("线性最好", "knowledge.amp-class-a"),
  ("折中", "knowledge.amp-class-ab"),
  ("仅限 FM / CW", "knowledge.amp-class-c"),
];

/// 概念卡摘词词条键；未知摘词回落到「末级 · 发射功率」。
pub(super) fn concept_key_key(key: &str) -> &'static str {
  CONCEPT_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.amp-key-pa")
}

/// 关系图键的词条键；未知键回落到第一个。
pub(super) fn fig_note_key(fig: &str) -> &'static str {
  FIG_NOTE_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == fig).then_some(*entry))
    .unwrap_or("knowledge.amp-fig-chain-note")
}

/// 短名词条键；未知短名回落到「模式」。
pub(super) fn short_key(short: &str) -> &'static str {
  TIP_SHORT_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == short).then_some(*entry))
    .unwrap_or("log.mode")
}

/// 边界名词条键；未知边界名回落到「信号边界」。
pub(super) fn guard_key(guard: &str) -> &'static str {
  TIP_GUARD_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == guard).then_some(*entry))
    .unwrap_or("knowledge.amp-tip-guard-mode")
}

/// 四道边界条短名词条键；未知值回落到「信号 · 线性」。
pub(super) fn rail_key(rail: &str) -> &'static str {
  TIP_RAIL_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == rail).then_some(*entry))
    .unwrap_or("knowledge.amp-tip-rail-mode")
}

/// 关键行词条键；未知关键行回落到第一条。
pub(super) fn tip_key_key(key: &str) -> &'static str {
  TIP_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.amp-tip-key-mode")
}

/// 摘词词条键；未知摘词回落到第一枚。
pub(super) fn chip_key(chip: &str) -> &'static str {
  CHIP_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == chip).then_some(*entry))
    .unwrap_or("knowledge.amp-chip-ssb")
}

/// 站名词条键；未知站名回落到「低功率」。
pub(super) fn node_label_key(label: &str) -> &'static str {
  NODE_LABEL_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == label).then_some(*entry))
    .unwrap_or("knowledge.amp-node-low")
}

/// 站副名词条键；未知副名回落到「RF 输入」。
pub(super) fn node_sub_key(sub: &str) -> &'static str {
  NODE_SUB_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == sub).then_some(*entry))
    .unwrap_or("knowledge.amp-node-low-sub")
}

/// 类别标签词条键；未知标签回落到首档（A 类）。
pub(super) fn class_tag_key(tag: &str) -> &'static str {
  CLASS_TAG_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == tag).then_some(*entry))
    .unwrap_or("knowledge.amp-class-a")
}

/// 本页所有词条引用的标签词（供单测核对词条不落空）。
#[cfg(test)]
pub(super) const GROUP_NAME_KEYS: [&str; 2] =
  ["knowledge.amp-group-chain", "knowledge.amp-group-linear"];

/// 本页所有分组提示词条（供单测核对词条不落空）。
#[cfg(test)]
pub(super) const GROUP_HINT_KEYS: [&str; 2] = [
  "knowledge.amp-group-chain-hint",
  "knowledge.amp-group-linear-hint",
];
