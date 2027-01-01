//! 现代风 `/iota` 的文案与派生单测：词条齐全、无设计期说明、摘词映射覆盖 core。
//!
//! 这里只核对词条与显示结果；编号解析、元数据长度与计数由 core 的测试覆盖。

use ham_web_core::iota::{
  IOTA_AWARD_READS, IOTA_FLOW, IOTA_ROLE_META, IOTA_TIP_META, group_code_examples,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、档案卡、概念面板、要点面板）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "shell.iota",
  "radio.islands-on-the-air",
  "knowledge.iota-kicker",
  "knowledge.iota-title-en",
  "knowledge.iota-intro",
  "knowledge.iota-bound",
  "knowledge.iota-tag-issuer",
  "knowledge.iota-dossier-aria",
  "knowledge.iota-stamp-aria",
  "knowledge.iota-stamp-note",
  "knowledge.iota-readout-programs",
  "knowledge.iota-readout-roles",
  "knowledge.iota-dossier-note",
  "knowledge.iota-concepts-title",
  "knowledge.iota-issuer-label",
  "knowledge.iota-code-flag",
  "knowledge.iota-code-aria",
  "knowledge.iota-code-part-continent",
  "knowledge.iota-code-part-group",
  "knowledge.iota-code-examples-aria",
  "knowledge.iota-example-no",
  "knowledge.iota-code-note",
  "knowledge.iota-role-tag-activate",
  "knowledge.iota-role-tag-points",
  "knowledge.iota-role-tag-collect",
  "knowledge.iota-role-tag-award",
  "knowledge.iota-award-threshold-label",
  "knowledge.iota-award-threshold-value",
  "knowledge.iota-award-result-value",
  "knowledge.iota-flow-label",
  "knowledge.iota-flow-activate",
  "knowledge.iota-flow-award",
  "knowledge.iota-flow-flag",
  "knowledge.iota-flow-aria",
  "knowledge.iota-concepts-foot",
  "knowledge.iota-notes-title",
  "knowledge.iota-notes-foot",
  "radio.key-concepts-heading",
  "common.taking-part",
  "knowledge.fl-readout-aria",
  "exam.formula-item-count",
  "rpg.rule-result",
  "log.callsign",
  "radio.reference-label",
  "knowledge.dvn-tip-tag-etiquette",
  "contest.log-it",
  "radio.log",
  "log.asia",
  "log.oceania",
];

/// 读者文案不得残留设计期说明。
const DESIGN_PHRASES: &[&str] = &[
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自 core",
  "crates/",
  "STATIC",
  "SIG ·",
  "LOCAL ·",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不请求后端",
  "静态数据",
  "静态页",
  "原文顺序",
];

#[test]
fn page_keys_exist_and_have_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert_ne!(text, *key, "缺少中文词条：{key}");
    assert!(!text.trim().is_empty(), "词条为空：{key}");
    for phrase in DESIGN_PHRASES {
      assert!(
        !text.contains(phrase),
        "词条 {key} 残留设计期说明「{phrase}」：{text}"
      );
    }
  }
}

#[test]
fn readouts_and_derived_copy_follow_core() {
  assert_eq!(concept_no_text(0), "01 / 05 · THE PROGRAM");
  assert_eq!(concept_no_text(2), "03 / 05 · ACTIVATOR");
  assert_eq!(concept_no_text(4), "05 / 05 · AWARD");
  assert_eq!(concepts_meta_text(), "5 条");
  assert_eq!(notes_meta_text(), "4 条");

  let readouts = dossier_readouts();
  let values: Vec<&str> = readouts.iter().map(|(value, _)| value.as_str()).collect();
  assert_eq!(values, ["1", "5", "2", "4"]);
  let keys: Vec<&str> = readouts.iter().map(|(_, key)| *key).collect();
  assert_eq!(
    keys,
    [
      "knowledge.iota-readout-programs",
      "radio.key-concepts-heading",
      "knowledge.iota-readout-roles",
      "common.taking-part",
    ]
  );

  assert_eq!(intro_text(), t("knowledge.iota-intro").replace("{}", "4"));
  assert_eq!(code_parts(), ("AS", "xxx"));
  assert_eq!(stamp_code_text(), "AS-xxx");
  assert_eq!(code_flag_text(), "2 EXAMPLES");
  assert_eq!(
    code_aria_text(),
    "岛组编号结构：洲代码 AS，连字符，组号占位 xxx"
  );
  assert_eq!(code_part_continent_text(), "洲 / 亚洲");
  assert_eq!(example_no_text(0), "例 01");
  assert_eq!(region_text("亚洲"), "亚洲");
  assert_eq!(region_text("大洋洲"), "大洋洲");
  assert_eq!(role_tag_text("登岛设台"), "登岛设台");
  assert_eq!(tip_tag_text("礼仪"), "礼仪");
  assert_eq!(tip_mark_text("日志"), "日志");
  assert_eq!(tip_mark_text("/P · /MM"), "/P · /MM");
  assert_eq!(flow_step_text("激活岛组"), "激活岛组");
  assert_eq!(
    flow_aria_text(),
    "角色关系示意：登岛设台 → 激活岛组 → 通联收集 → 获得奖状与奖牌"
  );
  assert_eq!(award_read_text("门槛"), "门槛");
  assert_eq!(award_read_text("结果"), "结果");
  for text in [
    code_flag_text(),
    code_aria_text(),
    code_note_text(),
    code_part_continent_text(),
    flow_aria_text(),
    stamp_aria_text("AS-xxx"),
    intro_text(),
  ] {
    assert!(!text.contains("{}"), "文案里残留占位符：{text}");
    assert!(!text.contains("knowledge."), "词条未命中词典：{text}");
  }
}

#[test]
fn mapping_tables_cover_every_core_excerpt() {
  assert_eq!(TIP_TAG_KEYS.len(), IOTA_TIP_META.len());
  for meta in &IOTA_TIP_META {
    assert!(
      TIP_TAG_KEYS.iter().any(|&(name, _)| name == meta.tag),
      "要点标签未登记词条：{}",
      meta.tag
    );
    assert_eq!(tip_tag_text(meta.tag), meta.tag);
    if meta
      .mark
      .chars()
      .any(|ch| ch.is_ascii_alphabetic() || ch == '/')
    {
      assert_eq!(tip_mark_text(meta.mark), meta.mark);
    } else {
      assert!(
        TIP_MARK_KEYS.iter().any(|&(name, _)| name == meta.mark),
        "要点标记未登记词条：{}",
        meta.mark
      );
      assert_eq!(tip_mark_text(meta.mark), meta.mark);
    }
  }

  for meta in &IOTA_ROLE_META {
    for tag in meta.tags {
      assert!(
        ROLE_TAG_KEYS.iter().any(|&(name, _)| name == tag),
        "角色摘词未登记词条：{tag}"
      );
      assert_eq!(role_tag_text(tag), tag);
    }
  }

  for step in IOTA_FLOW {
    assert!(
      FLOW_KEYS.iter().any(|&(name, _)| name == step),
      "关系链步骤未登记词条：{step}"
    );
    assert_eq!(flow_step_text(step), step);
  }

  for (label, value) in IOTA_AWARD_READS {
    for word in [label, value] {
      assert!(
        AWARD_READ_KEYS.iter().any(|&(name, _)| name == word),
        "奖状读数未登记词条：{word}"
      );
      assert_eq!(award_read_text(word), word);
    }
  }

  for (_, region) in group_code_examples() {
    assert!(
      REGION_KEYS.iter().any(|&(name, _)| name == region),
      "洲名未登记词条：{region}"
    );
    assert_eq!(region_text(region), region);
  }

  for key in PAGE_KEYS {
    let text = t(key);
    assert!(
      !text.contains("knowledge."),
      "词条 {key} 未命中词典：{text}"
    );
  }
}

#[test]
fn unknown_excerpts_fall_back_to_core_wording() {
  assert_eq!(region_text("新大洲"), "新大洲");
  assert_eq!(role_tag_text("新角色词"), "新角色词");
  assert_eq!(tip_tag_text("新标签"), "新标签");
  assert_eq!(flow_step_text("新步骤"), "新步骤");
  assert_eq!(award_read_text("新读数"), "新读数");
}
