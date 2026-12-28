//! 页面文案映射：把 core 的编号 / 查项 / 摘词接到三语词条，并派生页头计数、面板口径、
//! 读数小注与级联链提示。
//!
//! 查项与摘词在 core 里以中文派生值保存；这里的映射表把它们一一对到词条，
//! 单测保证 core 的每条查项与摘词都在表里登记、中文词条与 core 摘词逐字一致。

use ham_web_core::power_supply::{
  SUPPLY_CHECK_META, SUPPLY_CONCEPTS, SUPPLY_TYPES, supply_segment_count, supply_stage_join,
  supply_stage_parts,
};

use crate::i18n::{t, tf, tp};

/// 页头计数 1：`3 类电源`。
pub(super) fn type_count_text() -> String {
  let count = SUPPLY_TYPES.len();
  tp("knowledge.pws-count-types", count, &[&count.to_string()])
}

/// 页头计数 2：`4 个概念`（复用 `exam.confusables-concepts-count`）。
pub(super) fn concept_count_text() -> String {
  let count = SUPPLY_CONCEPTS.len();
  tp(
    "exam.confusables-concepts-count",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 3：`4 条要点`（复用 `knowledge.cw-tip-count`）。
pub(super) fn check_count_text() -> String {
  let count = SUPPLY_CHECK_META.len();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 页头计数 4：`21 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = supply_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 页头导语：电源类型、概念与要点的数量都由源表长度派生。
pub(super) fn intro_text() -> String {
  let types = SUPPLY_TYPES.len().to_string();
  let concepts = SUPPLY_CONCEPTS.len().to_string();
  let checks = SUPPLY_CHECK_META.len().to_string();
  tf("knowledge.pws-intro", &[&types, &concepts, &checks])
}

/// 母线示意的语义名：两处 13.8V 读数按当前语言取同一份本地化串。
pub(super) fn net_aria_text() -> String {
  let bus = t("knowledge.pw-bus-reading");
  tf("knowledge.pws-net-aria", &[&bus, &bus])
}

/// 01 面板口径：`3 类 · 3 × 3 字段`。
pub(super) fn types_meta_text() -> String {
  let count = SUPPLY_TYPES.len();
  let n = count.to_string();
  tp("knowledge.pws-types-meta", count, &[&n, &n])
}

/// 02 面板口径：`4 站 · 图形为示意`。
pub(super) fn rail_meta_text() -> String {
  let count = SUPPLY_CONCEPTS.len();
  tp("knowledge.pws-rail-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`4 条`（复用 `exam.formula-item-count`）。
pub(super) fn checks_meta_text() -> String {
  let count = SUPPLY_CHECK_META.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 级联链段数提示：`3 级` / `2 级`（复用 `knowledge.rst-level-count`）；
/// `/` 并列链写 `2 体系`（复用 `knowledge.exam-comparison-count-systems`）。
pub(super) fn stage_hint_text(principle: &str) -> String {
  let count = supply_stage_parts(principle).len();
  let key = if supply_stage_join(principle) == "/" {
    "knowledge.exam-comparison-count-systems"
  } else {
    "knowledge.rst-level-count"
  };
  tp(key, count, &[&count.to_string()])
}

/// 查项（core 派生中文）→ 三语词条键；`场景` / `干扰` 复用既有词条。
///
/// 表外的值只可能来自 core 新增查项：单测逐条核对 `SUPPLY_CHECK_META` 都已登记，
/// 不会静默落到 [`check_key_key`] 的兜底。
pub(super) const CHECK_KEY_ENTRIES: [(&str, &str); 4] = [
  ("场景", "exam.reference-phrases-col-scene"),
  ("干扰", "knowledge.anz-tag-noise"),
  ("余量", "knowledge.pws-check-key-margin"),
  ("接线", "knowledge.pws-check-key-wire"),
];

/// 摘词（core 派生中文）→ 三语词条键；`屏蔽` / `共模扼流圈` 复用既有词条。
pub(super) const TAG_ENTRIES: [(&str, &str); 12] = [
  ("基地台", "knowledge.pws-tag-base"),
  ("便携", "knowledge.pws-tag-portable"),
  ("磷酸铁锂电池", "knowledge.pws-tag-lifepo4"),
  ("HF 接收", "knowledge.pws-tag-hf-rx"),
  ("屏蔽", "knowledge.cn-word-shield"),
  ("共模扼流圈", "knowledge.pt-chip-choke"),
  ("额定电流", "knowledge.pws-tag-rated-current"),
  ("最大发射电流", "knowledge.pws-tag-max-tx-current"),
  ("20% 余量", "knowledge.pws-tag-headroom"),
  ("线径", "knowledge.pws-tag-gauge"),
  ("压接", "knowledge.pws-tag-crimp"),
  ("压降与发热", "knowledge.pws-tag-drop-heat"),
];

/// 查项词条键（`场景` / `干扰` 复用既有词条）；未知查项回落到「接线」。
pub(super) fn check_key_key(key: &str) -> &'static str {
  CHECK_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.pws-check-key-wire")
}

/// 摘词词条键（`屏蔽` / `共模扼流圈` 复用既有词条）；未知摘词回落到「压降与发热」。
pub(super) fn tag_key(tag: &str) -> &'static str {
  TAG_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == tag).then_some(*entry))
    .unwrap_or("knowledge.pws-tag-drop-heat")
}

/// 读数小注 1：`线性 · 开关 · 电池直供`。
pub(super) fn readout_types_sub() -> String {
  t("knowledge.pws-readout-types-sub")
}

/// 读数小注 2：`对应 12V 铅酸浮充`（复用 `knowledge.pw-readout-bus-sub`）。
pub(super) fn readout_bus_sub() -> String {
  t("knowledge.pw-readout-bus-sub")
}

/// 读数小注 3：`电压 · 纹波 · 压降 · 保护`。
pub(super) fn readout_concepts_sub() -> String {
  t("knowledge.pws-readout-concepts-sub")
}

/// 读数小注 4：`场景 · 干扰 · 余量 · 接线`。
pub(super) fn readout_checks_sub() -> String {
  t("knowledge.pws-readout-checks-sub")
}
