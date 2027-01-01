//! 页面文案与派生读数：把 `ham_web_core::iota` 的计数、摘词与编号示例接到三语词条。
//!
//! core 只有 5 条概念与 4 条要点原文；编号拆读、角色关键词、奖状门槛 / 结果、关系链
//! 与读数都是呈现层，不新增门槛数字、积分规则或官方流程。中文摘词按映射表对到三语
//! 词条（能复用既有词条的复用），单测保证 core 的每条摘词都在表里登记。

use ham_web_core::iota::{
  IOTA_CONCEPT_META, IOTA_FLOW, group_code_examples, group_code_parts, iota_concept_count,
  iota_program_count, iota_role_count, iota_tip_count,
};
use ham_web_core::text::format_two_digits;

use crate::i18n::{t, tf, tp};

/// 一条概念的编号行：`01 / 05 · THE PROGRAM`。
pub(super) fn concept_no_text(index: usize) -> String {
  let Some(meta) = IOTA_CONCEPT_META.get(index) else {
    return String::new();
  };
  format!(
    "{} / {} · {}",
    meta.no,
    format_two_digits(iota_concept_count()),
    meta.en
  )
}

/// 01 面板口径：`5 条`（复用公式页的通用「{} 条」词条）。
pub(super) fn concepts_meta_text() -> String {
  count_text(iota_concept_count())
}

/// 02 面板口径：`4 条`。
pub(super) fn notes_meta_text() -> String {
  count_text(iota_tip_count())
}

fn count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 页头范围说明（要点数由 core 派生）。
pub(super) fn intro_text() -> String {
  let tips = iota_tip_count().to_string();
  tf("knowledge.iota-intro", &[&tips])
}

/// 页头档案四格读数（数值由 core 集合长度 / 条目数派生，标签走三语词条）。
pub(super) fn dossier_readouts() -> [(String, &'static str); 4] {
  [
    (
      iota_program_count().to_string(),
      "knowledge.iota-readout-programs",
    ),
    (
      iota_concept_count().to_string(),
      "radio.key-concepts-heading",
    ),
    (
      iota_role_count().to_string(),
      "knowledge.iota-readout-roles",
    ),
    (iota_tip_count().to_string(), "common.taking-part"),
  ]
}

/// 编号解剖的洲代码与组号占位（从第一个示例 `AS-xxx` 拆出）。
pub(super) fn code_parts() -> (&'static str, &'static str) {
  group_code_parts().unwrap_or(("AS", "xxx"))
}

/// 印记中心的示例编号（取第一个示例）。
pub(super) fn stamp_code_text() -> String {
  group_code_examples()
    .first()
    .map_or_else(|| "AS-xxx".to_owned(), |&(code, _)| code.to_owned())
}

/// 印记的示意 aria-label（示例编号由 core 派生）。
pub(super) fn stamp_aria_text(code: &str) -> String {
  tf("knowledge.iota-stamp-aria", &[code])
}

/// 编号面板右上角的示例数：`2 EXAMPLES`。
pub(super) fn code_flag_text() -> String {
  let count = group_code_examples().len().to_string();
  tf("knowledge.iota-code-flag", &[&count])
}

/// 编号解剖的 aria-label（洲代码与组号占位由 core 拆出）。
pub(super) fn code_aria_text() -> String {
  let (continent, group) = code_parts();
  tf("knowledge.iota-code-aria", &[continent, group])
}

/// 编号解剖「洲」格的小注：`洲 / 亚洲`。
pub(super) fn code_part_continent_text() -> String {
  let region = group_code_examples()
    .first()
    .map_or("", |&(_, region)| region);
  tf(
    "knowledge.iota-code-part-continent",
    &[&region_text(region)],
  )
}

/// 示例编号：`例 01`。
pub(super) fn example_no_text(index: usize) -> String {
  tf(
    "knowledge.iota-example-no",
    &[&format_two_digits(index + 1)],
  )
}

/// 编号底注（列出 core 给出的两个前缀，不推断其它大洲）。
pub(super) fn code_note_text() -> String {
  let prefixes = group_code_examples()
    .iter()
    .filter_map(|&(code, _)| code.split_once('-').map(|(prefix, _)| prefix))
    .collect::<Vec<_>>()
    .join(" / ");
  tf("knowledge.iota-code-note", &[&prefixes])
}

/// 洲名（core 原文中文）→ 三语词条键。
pub(super) const REGION_KEYS: [(&str, &str); 2] = [("亚洲", "log.asia"), ("大洋洲", "log.oceania")];

/// 洲名译文；未登记时回落 core 原文。
pub(super) fn region_text(region: &str) -> String {
  lookup(&REGION_KEYS, region).map_or_else(|| region.to_owned(), t)
}

/// 角色摘词（core 原文中文）→ 三语词条键。
pub(super) const ROLE_TAG_KEYS: [(&str, &str); 4] = [
  ("登岛设台", "knowledge.iota-role-tag-activate"),
  ("积累积分", "knowledge.iota-role-tag-points"),
  ("通联收集", "knowledge.iota-role-tag-collect"),
  ("满足奖状要求", "knowledge.iota-role-tag-award"),
];

/// 角色摘词译文；未登记时回落 core 原文。
pub(super) fn role_tag_text(tag: &str) -> String {
  lookup(&ROLE_TAG_KEYS, tag).map_or_else(|| tag.to_owned(), t)
}

/// 要点标签（core 原文中文）→ 三语词条键（能复用既有词条的复用）。
pub(super) const TIP_TAG_KEYS: [(&str, &str); 4] = [
  ("呼号", "log.callsign"),
  ("编号", "radio.reference-label"),
  ("礼仪", "knowledge.dvn-tip-tag-etiquette"),
  ("记录", "contest.log-it"),
];

/// 要点标记（含汉字的摘词）→ 三语词条键；纯拉丁标记按原样显示。
pub(super) const TIP_MARK_KEYS: [(&str, &str); 1] = [("日志", "radio.log")];

/// 要点标签译文；未登记时回落 core 原文。
pub(super) fn tip_tag_text(tag: &str) -> String {
  lookup(&TIP_TAG_KEYS, tag).map_or_else(|| tag.to_owned(), t)
}

/// 要点标记译文；未登记时按原样显示。
pub(super) fn tip_mark_text(mark: &str) -> String {
  lookup(&TIP_MARK_KEYS, mark).map_or_else(|| mark.to_owned(), t)
}

/// 关系链四步（core 原文中文）→ 三语词条键（两枚角色摘词复用角色词条）。
pub(super) const FLOW_KEYS: [(&str, &str); 4] = [
  ("登岛设台", "knowledge.iota-role-tag-activate"),
  ("激活岛组", "knowledge.iota-flow-activate"),
  ("通联收集", "knowledge.iota-role-tag-collect"),
  ("获得奖状与奖牌", "knowledge.iota-flow-award"),
];

/// 关系链步骤译文；未登记时回落 core 原文。
pub(super) fn flow_step_text(step: &str) -> String {
  lookup(&FLOW_KEYS, step).map_or_else(|| step.to_owned(), t)
}

/// 关系链的 aria-label（四步译文由 core 顺序生成）。
pub(super) fn flow_aria_text() -> String {
  let steps: Vec<String> = IOTA_FLOW.iter().map(|step| flow_step_text(step)).collect();
  let args: Vec<&str> = steps.iter().map(String::as_str).collect();
  tf("knowledge.iota-flow-aria", &args)
}

/// 奖状条两格读数（core 摘词中文）→ 三语词条键。
pub(super) const AWARD_READ_KEYS: [(&str, &str); 4] = [
  ("门槛", "knowledge.iota-award-threshold-label"),
  ("规定数量", "knowledge.iota-award-threshold-value"),
  ("结果", "rpg.rule-result"),
  ("奖状 + 奖牌", "knowledge.iota-award-result-value"),
];

/// 奖状条读数译文；未登记时回落 core 原文。
pub(super) fn award_read_text(word: &str) -> String {
  lookup(&AWARD_READ_KEYS, word).map_or_else(|| word.to_owned(), t)
}

fn lookup(entries: &'static [(&'static str, &'static str)], value: &str) -> Option<&'static str> {
  entries
    .iter()
    .find_map(|&(name, key)| (name == value).then_some(key))
}
