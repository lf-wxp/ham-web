//! 页面读数与面板说明的翻译。只在响应式闭包内取词，让原地切换语言同时更新可见与读屏文案。

use ham_web_core::balun::{
  BALUN_CONCEPTS, BALUN_MIXES, BALUN_RATIOS, BALUN_SEGMENT_COUNTS, BALUN_TIPS,
  BALUN_TRAP_COMPARISONS, BALUN_TURNS_RANGES, BalunConceptGroup, BalunRatioGroup, BalunReading,
  BalunTurnsRange, balun_concept_count, balun_number, balun_ratio_group_count, balun_segment_count,
};

use crate::i18n::{decimal_comma, t, tf, tp};

/// 同一型号的两个词条必须成对，行数跟随 core 的材质清单。
pub(super) const MIX_LABELS: [(&str, &str); BALUN_MIXES.len()] = [
  ("knowledge.bn-mix-31-name", "knowledge.bn-mix-31-use"),
  ("knowledge.bn-mix-43-name", "knowledge.bn-mix-43-use"),
  ("knowledge.bn-mix-61-name", "knowledge.bn-mix-61-use"),
];

pub(super) fn concept_count_text() -> String {
  let count = BALUN_CONCEPTS.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

pub(super) fn ratio_count_text() -> String {
  let count = BALUN_RATIOS.len();
  tp("knowledge.bn-ratio-count", count, &[&count.to_string()])
}

pub(super) fn tip_count_text() -> String {
  let count = BALUN_TIPS.len();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

pub(super) fn segment_count_text() -> String {
  let count = balun_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

pub(super) fn scope_text() -> String {
  let concepts = BALUN_CONCEPTS.len().to_string();
  let ratios = BALUN_RATIOS.len().to_string();
  let tips = BALUN_TIPS.len().to_string();
  tf("knowledge.bn-scope", &[&concepts, &ratios, &tips])
}

pub(super) fn index_aria_text() -> String {
  let count = BALUN_CONCEPTS.len();
  tp("knowledge.bn-index-aria", count, &[&count.to_string()])
}

pub(super) fn identify_meta_text() -> String {
  let total = BALUN_CONCEPTS.len().to_string();
  let direction = balun_concept_count(BalunConceptGroup::Direction).to_string();
  let imp = balun_concept_count(BalunConceptGroup::Impl).to_string();
  tf("knowledge.bn-identify-meta", &[&total, &direction, &imp])
}

pub(super) fn subcount_a_text() -> String {
  let count = balun_concept_count(BalunConceptGroup::Direction).to_string();
  tf("knowledge.bn-subcount-a", &[&count])
}

pub(super) fn subcount_b_text() -> String {
  let count = balun_concept_count(BalunConceptGroup::Impl).to_string();
  tf("knowledge.bn-subcount-b", &[&count])
}

pub(super) fn ratios_meta_text() -> String {
  let total = BALUN_RATIOS.len().to_string();
  let groups = BalunRatioGroup::ALL.len().to_string();
  let comparisons = BALUN_TRAP_COMPARISONS.to_string();
  tf("knowledge.bn-ratios-meta", &[&total, &groups, &comparisons])
}

pub(super) fn build_meta_text() -> String {
  let tips = BALUN_TIPS.len().to_string();
  let mixes = BALUN_MIXES.len().to_string();
  let turns = BALUN_TURNS_RANGES.len().to_string();
  tf("knowledge.bn-build-meta", &[&tips, &mixes, &turns])
}

pub(super) fn concepts_sub_text() -> String {
  let direction = balun_concept_count(BalunConceptGroup::Direction).to_string();
  let imp = balun_concept_count(BalunConceptGroup::Impl).to_string();
  tf("knowledge.bn-readout-concepts-sub", &[&direction, &imp])
}

pub(super) fn ratios_sub_text() -> String {
  let groups = BalunRatioGroup::ALL.len().to_string();
  let four_one = balun_ratio_group_count(BalunRatioGroup::Ratio4To1).to_string();
  tf("knowledge.bn-readout-ratios-sub", &[&groups, &four_one])
}

pub(super) fn segments_sub_text() -> String {
  let [concepts, ratios, tips] = BALUN_SEGMENT_COUNTS.map(|n| n.to_string());
  tf(
    "knowledge.bn-readout-segments-sub",
    &[&concepts, &ratios, &tips],
  )
}

pub(super) fn reading_text(reading: BalunReading) -> String {
  match reading {
    BalunReading::Value(text) => balun_number(text, decimal_comma()),
    BalunReading::Feedpoint => t("knowledge.bn-zin-feedpoint"),
    BalunReading::Coax => t("knowledge.bn-zout-coax"),
    BalunReading::LongWire => t("knowledge.bn-zin-long-wire"),
  }
}

pub(super) fn op_text(group: BalunRatioGroup) -> String {
  group
    .operation()
    .map_or_else(|| t("knowledge.bn-op-unchanged"), str::to_owned)
}

pub(super) fn turns_value_text(range: &BalunTurnsRange) -> String {
  let [from, to] = range.numbers();
  tf("knowledge.bn-turns-value", &[&from, &to])
}

pub(super) fn turns_aria_text() -> String {
  let [toroid, air] = BALUN_TURNS_RANGES;
  let [toroid_from, toroid_to] = toroid.numbers();
  let [air_from, air_to] = air.numbers();
  tf(
    "knowledge.bn-turns-aria",
    &[&toroid_from, &toroid_to, &air_from, &air_to],
  )
}
