//! 现代风 `/dx` 的文案与派生单测：词条齐全、无设计期说明、摘词映射覆盖 core。
//!
//! 这里只核对词条与显示结果；频率解析、元数据长度与计数由 core 的测试覆盖。

use ham_web_core::dx::{DX_CALLERS, DX_CONCEPT_META, DX_TIP_META};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、分裂台、概念面板、四拍面板）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "shell.dx-techniques",
  "radio.split-operation-dx-window",
  "knowledge.dx-kicker",
  "knowledge.dx-title-en",
  "knowledge.dx-intro",
  "knowledge.dx-fact-listen",
  "knowledge.dx-fact-window",
  "knowledge.dx-split-listen",
  "knowledge.dx-console-title",
  "knowledge.dx-console-rx",
  "knowledge.dx-console-tx",
  "knowledge.dx-console-aria",
  "knowledge.dx-window-title",
  "knowledge.dx-window-use",
  "knowledge.dx-read-rx",
  "knowledge.dx-read-tx",
  "knowledge.dx-console-note",
  "knowledge.ms-concepts-title",
  "knowledge.dx-sequence-title",
  "knowledge.dx-pileup-key",
  "knowledge.dx-stack-title",
  "knowledge.dx-stack-count",
  "knowledge.dx-stack-aria",
  "knowledge.dx-stack-hit",
  "knowledge.dx-stack-legend-hit",
  "knowledge.dx-stack-legend-wait",
  "knowledge.dx-stack-note",
  "knowledge.dx-do-label",
  "knowledge.dx-tip-tag-wait",
  "knowledge.dx-boundary-ban",
  "knowledge.dx-tip-key-listen",
  "knowledge.dx-tip-key-call",
  "knowledge.dx-tip-key-transmit",
  "knowledge.dx-tip-key-wait",
  "knowledge.dx-tip-do-listen",
  "knowledge.dx-tip-do-call",
  "knowledge.dx-tip-do-transmit",
  "knowledge.dx-tip-do-wait",
  "knowledge.dx-tip-ban-listen",
  "knowledge.dx-tip-ban-call",
  "knowledge.dx-tip-ban-transmit",
  "knowledge.dx-tip-cond-wait",
  "knowledge.mdm-concept-count",
  "knowledge.lc-tip-count",
  "knowledge.wspr-segment-count",
  "exam.formula-item-count",
  "knowledge.so-k-listen",
  "knowledge.cw-phase-call-title",
  "rpg.attack",
  "knowledge.dsp-role-condition",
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
  "外壳追加",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不请求后端",
  "静态数据",
  "静态页",
  "静态速查",
  "原文顺序",
  "原文",
  "示意样本",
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
  assert_eq!(concept_count_text(), "4 概念");
  assert_eq!(tip_count_text(), "4 要点");
  assert_eq!(segment_count_text(), "12 段文字");
  assert_eq!(concepts_meta_text(), "4 条");
  assert_eq!(sequence_meta_text(), "4 条");

  let facts = head_facts();
  assert_eq!(facts.len(), 3);
  assert_eq!(facts[0].label, "听 / 发");
  assert_eq!(facts[0].value, "A 听 · B 发");
  assert!(facts[0].unit.is_none());
  assert!(!facts[0].mono);
  assert_eq!(facts[1].label, "UP");
  assert_eq!(facts[1].value, "1–10");
  assert_eq!(facts[1].unit.as_deref(), Some("kHz"));
  assert!(facts[1].mono);
  assert_eq!(facts[2].label, "20m 窗口");
  assert_eq!(facts[2].value, "14.190–14.200");
  assert!(facts[2].unit.is_none());
  assert!(facts[2].mono);

  assert_eq!(up_parts(), ("1–10", "kHz"));
  assert_eq!(up_full_text(), "UP 1–10 kHz");
  assert_eq!(window_example(), ("20m", "14.190–14.200"));
  assert_eq!(window_range(), "14.190–14.200");
  assert_eq!(window_edges(), ("14.190", "14.200"));
  assert_eq!(window_full_text(), "20m 14.190–14.200");
  assert_eq!(window_title_text(), "DX WINDOW / 20m 示例");
  assert_eq!(
    console_aria_text(),
    "分裂台示意：A 听 · B 发，UP 1–10 kHz，DX 窗口 20m 14.190–14.200（专供 DX 发射 · 本地守听）；不是电台实时频率。"
  );

  assert_eq!(stack_count_text(), "6 CALL");
  assert_eq!(caller_no_text(0), "CALL 01");
  assert_eq!(caller_no_text(3), "CALL 04");
  assert_eq!(caller_no_text(5), "CALL 06");

  for text in [
    concept_count_text(),
    tip_count_text(),
    segment_count_text(),
    concepts_meta_text(),
    sequence_meta_text(),
    up_full_text(),
    window_full_text(),
    window_title_text(),
    console_aria_text(),
    stack_count_text(),
    t("knowledge.dx-intro"),
    t("knowledge.dx-console-note"),
    t("knowledge.dx-stack-note"),
    t("knowledge.dx-stack-aria"),
  ] {
    assert!(!text.contains("{}"), "文案里残留占位符：{text}");
    assert!(!text.contains("knowledge."), "词条未命中词典：{text}");
  }
}

#[test]
fn mapping_tables_cover_every_core_excerpt() {
  for meta in &DX_CONCEPT_META {
    let needs_translation = meta
      .key
      .chars()
      .any(|ch| ('\u{4E00}'..='\u{9FFF}').contains(&ch));
    if needs_translation {
      assert!(
        CONCEPT_KEY_KEYS.iter().any(|&(name, _)| name == meta.key),
        "概念读法键未登记词条：{}",
        meta.key
      );
    }
    assert_eq!(concept_key_text(meta.key), meta.key);
  }

  for meta in &DX_TIP_META {
    assert!(
      TIP_TAG_KEYS.iter().any(|&(name, _)| name == meta.tag),
      "要点标签未登记词条：{}",
      meta.tag
    );
    assert!(
      TIP_KEY_KEYS.iter().any(|&(name, _)| name == meta.key),
      "要点读法键未登记词条：{}",
      meta.key
    );
    assert!(
      TIP_ACTION_KEYS.iter().any(|&(name, _)| name == meta.action),
      "要点动作未登记词条：{}",
      meta.action
    );
    assert!(
      BOUNDARY_LABEL_KEYS
        .iter()
        .any(|&(name, _)| name == meta.boundary_label),
      "边界标签未登记词条：{}",
      meta.boundary_label
    );
    assert!(
      TIP_BOUNDARY_KEYS
        .iter()
        .any(|&(name, _)| name == meta.boundary),
      "边界句未登记词条：{}",
      meta.boundary
    );
    assert_eq!(tip_tag_text(meta.tag), meta.tag);
    assert_eq!(tip_key_text(meta.key), meta.key);
    assert_eq!(tip_action_text(meta.action), meta.action);
    assert_eq!(
      boundary_label_text(meta.boundary_label),
      meta.boundary_label
    );
    assert_eq!(tip_boundary_text(meta.boundary), meta.boundary);
  }

  for (index, _) in DX_CALLERS.iter().enumerate() {
    assert_eq!(caller_no_text(index), format!("CALL {:02}", index + 1));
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
  assert_eq!(concept_key_text("新读法键"), "新读法键");
  assert_eq!(tip_tag_text("新标签"), "新标签");
  assert_eq!(tip_key_text("新要点键"), "新要点键");
  assert_eq!(tip_action_text("新动作"), "新动作");
  assert_eq!(boundary_label_text("新边界"), "新边界");
  assert_eq!(tip_boundary_text("新边界句"), "新边界句");
}

#[test]
fn readouts_fall_back_to_meta_keys() {
  // core 原文解析断了也要给出读法键里的数字，而不是空读数或半截文本。
  assert_eq!(up_parts_from_key("UP 1–10 kHz"), ("1–10", "kHz"));
  assert_eq!(
    window_example_from_key("20m 14.190–14.200"),
    ("20m", "14.190–14.200")
  );
  assert_eq!(
    window_edges_from_range("14.190–14.200"),
    ("14.190", "14.200")
  );
  // 键本身缺损时退为空串，不 panic、不残留半个数值。
  assert_eq!(up_parts_from_key(""), ("", ""));
  assert_eq!(window_example_from_key(""), ("", ""));
  assert_eq!(window_edges_from_range(""), ("", ""));
}
