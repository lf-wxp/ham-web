//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::emcomm::{
  EMCOMM_FREQ_META, EMCOMM_NODE_META, EMCOMM_NTS_META, EMCOMM_ORG_META, EMCOMM_RULE_META,
  EMCOMM_TIPS, emcomm_band_freq_count, emcomm_freq_count, emcomm_freq_value_count,
  emcomm_item_count, emcomm_segment_count,
};

use super::labels::*;
use crate::i18n::{t, tf, tp};

/// 页面用到的三语词条都能解析。
const PAGE_KEYS: &[&str] = &[
  "knowledge.emcomm-kicker",
  "knowledge.emcomm-title-mod",
  "knowledge.emcomm-count-freqs",
  "knowledge.emcomm-count-rules",
  "knowledge.emcomm-scope",
  "knowledge.emcomm-link-nts",
  "knowledge.emcomm-link-portable",
  "knowledge.emcomm-crest-aria",
  "knowledge.emcomm-crest-head",
  "knowledge.emcomm-crest-orgs",
  "knowledge.emcomm-crest-band-freqs",
  "knowledge.emcomm-crest-rules",
  "knowledge.emcomm-crest-note",
  "knowledge.emcomm-orgs-title",
  "knowledge.emcomm-orgs-meta",
  "knowledge.emcomm-orgs-lead",
  "knowledge.emcomm-orgs-aria",
  "knowledge.emcomm-orgs-foot",
  "knowledge.emcomm-scope-ares",
  "knowledge.emcomm-scope-races",
  "knowledge.emcomm-scope-generic",
  "knowledge.emcomm-field-title",
  "knowledge.emcomm-count-nodes",
  "knowledge.emcomm-count-traffic",
  "knowledge.emcomm-field-lead",
  "knowledge.emcomm-key-sitelink",
  "knowledge.emcomm-key-battery",
  "knowledge.emcomm-key-portable",
  "knowledge.emcomm-key-coverage",
  "knowledge.emcomm-key-command",
  "knowledge.emcomm-nts-link",
  "knowledge.emcomm-nts-path-label",
  "knowledge.emcomm-sheet-head",
  "knowledge.emcomm-sheet-aria",
  "knowledge.emcomm-field-handling",
  "knowledge.emcomm-field-origin",
  "knowledge.emcomm-field-check",
  "knowledge.emcomm-tail-address",
  "knowledge.emcomm-tail-signature",
  "knowledge.emcomm-sheet-note",
  "knowledge.emcomm-field-foot",
  "knowledge.emcomm-freq-title",
  "knowledge.emcomm-freq-scope",
  "knowledge.emcomm-caveat-title",
  "knowledge.emcomm-caveat-text",
  "knowledge.emcomm-band-aria",
  "knowledge.emcomm-plates-aria",
  "knowledge.emcomm-use-calling",
  "knowledge.emcomm-use-traffic",
  "knowledge.emcomm-count-values",
  "knowledge.emcomm-freq-foot",
  "knowledge.emcomm-rules-title",
  "knowledge.emcomm-rules-meta",
  "knowledge.emcomm-rule-lead-title",
  "knowledge.emcomm-tag-command",
  "knowledge.emcomm-tag-drill",
  "knowledge.emcomm-stamp-listen",
  "knowledge.emcomm-stamp-send",
  "knowledge.emcomm-rules-foot",
  "knowledge.sv-tip-key-listen",
  "exam.confusables-concepts-count",
  "knowledge.ft8-modes-meta",
  "exam.formula-item-count",
  "knowledge.rt-band-count",
  "log.labels-qsos-pages",
  "knowledge.rg-index-fields",
  "knowledge.rg-zone-preamble",
  "tools.radiogram-body",
  "tools.radiogram-precedence",
  "tools.radiogram-place",
  "contest.serial",
  "log.time",
  "log.date",
  "knowledge.pw-node-source",
  "radio.log",
  "shell.emergency-comms-title",
  "knowledge.ares-amateur-emergency-service",
  "shell.band-plan",
];

/// 读者文案（范围说明、读图注与面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    concept_count_text(),
    freq_count_text(),
    rule_count_text(),
    crest_band_freqs_text(),
    orgs_meta_text(),
    field_meta_text(),
    freq_meta_text(),
    freq_foot_text(),
    rules_meta_text(),
    sheet_count_text(),
    band_count_text(1),
    band_aria_text("VHF"),
    plates_aria_text("HF"),
    band_use_text("HF"),
    band_use_text("VHF"),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
      "原文",
      "原文顺序",
      "顺序不变",
      "取自 core",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "STATIC",
      "SIG ·",
      "NO INPUT",
      "TOPIC_TOPS",
      "RELATED",
      "呈现派生",
      "设计标注",
      "独立路由",
      "不写 URL",
      "不落盘",
      "译键",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面用到的词条都能解析，且没有把语义 key 当文案显示。
#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
  // 复数词条在英文 count = 1 时用单数词形。
  assert_eq!(freq_count_text(), "4 条频率");
  assert_eq!(t("knowledge.emcomm-count-freqs"), "{} 条频率");
}

/// 中文界面下：组织标签、节点摘词、NTS 字段 / 尾部、频率用途与要点短标签与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in EMCOMM_ORG_META {
    assert_eq!(org_scope_text(meta.scope), meta.scope);
  }
  for meta in EMCOMM_NODE_META {
    for key in meta.keys {
      assert_eq!(node_key_text(key), *key);
    }
  }
  for field in EMCOMM_NTS_META.fields {
    assert_eq!(nts_field_text(field), *field);
  }
  for part in EMCOMM_NTS_META.tail {
    assert_eq!(nts_tail_text(part), *part);
  }
  for meta in EMCOMM_FREQ_META {
    assert_eq!(freq_usage_text(meta.usage), meta.usage);
  }
  for meta in EMCOMM_RULE_META {
    assert_eq!(rule_tag_text(meta.tag), meta.tag);
  }
  // 未知值原样回落。
  assert_eq!(org_scope_text("未知标签"), "未知标签");
  assert_eq!(node_key_text("未知摘词"), "未知摘词");
  assert_eq!(nts_field_text("未知字段"), "未知字段");
  assert_eq!(nts_tail_text("未知尾部"), "未知尾部");
  assert_eq!(freq_usage_text("未知用途"), "未知用途");
  assert_eq!(rule_tag_text("未知标签"), "未知标签");
}

/// 映射表覆盖 core 的每一条标签 / 摘词 / 字段 / 用途 / 短标签。
#[test]
fn every_core_label_is_registered() {
  for meta in EMCOMM_ORG_META {
    assert!(ORG_SCOPE_ENTRIES.iter().any(|&(v, _)| v == meta.scope));
  }
  for meta in EMCOMM_NODE_META {
    for key in meta.keys {
      assert!(NODE_KEY_ENTRIES.iter().any(|&(v, _)| v == *key));
    }
  }
  for field in EMCOMM_NTS_META.fields {
    assert!(NTS_FIELD_ENTRIES.iter().any(|&(v, _)| v == *field));
  }
  for part in EMCOMM_NTS_META.tail {
    assert!(NTS_TAIL_ENTRIES.iter().any(|&(v, _)| v == *part));
  }
  for meta in EMCOMM_FREQ_META {
    assert!(FREQ_USAGE_ENTRIES.iter().any(|&(v, _)| v == meta.usage));
  }
  for meta in EMCOMM_RULE_META {
    assert!(RULE_TAG_ENTRIES.iter().any(|&(v, _)| v == meta.tag));
  }
  // 只有第 1 条总则带 lead；至少有一条平行纪律。
  assert_eq!(EMCOMM_RULE_META.iter().filter(|meta| meta.lead).count(), 1);
  assert!(EMCOMM_TIPS.len() > 1);
}

/// 页头计数、面板口径与频点派生都由源表长度 / 元数据得到。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(emcomm_item_count(), 15);
  assert_eq!(emcomm_segment_count(), 25);
  assert_eq!(emcomm_freq_value_count(), 5);
  assert!(
    concept_count_text().contains('6'),
    "{}",
    concept_count_text()
  );
  assert!(freq_count_text().contains('4'), "{}", freq_count_text());
  assert!(rule_count_text().contains('5'), "{}", rule_count_text());
  assert!(orgs_meta_text().contains('3'), "{}", orgs_meta_text());
  assert!(field_meta_text().contains('2'), "{}", field_meta_text());
  assert!(field_meta_text().contains('1'), "{}", field_meta_text());
  assert!(freq_meta_text().contains('4'), "{}", freq_meta_text());
  assert!(freq_meta_text().contains('3'), "{}", freq_meta_text());
  assert!(
    freq_foot_text().contains("4 条频率"),
    "{}",
    freq_foot_text()
  );
  assert!(
    freq_foot_text().contains("5 个频值"),
    "{}",
    freq_foot_text()
  );
  assert!(rules_meta_text().contains('5'), "{}", rules_meta_text());
  assert!(sheet_count_text().contains('8'), "{}", sheet_count_text());
  assert_eq!(sheet_count_text(), "8 个字段");
  assert_eq!(band_count_text(emcomm_band_freq_count("VHF")), "1 条");
  assert_eq!(band_count_text(emcomm_band_freq_count("HF")), "2 条");
  assert_eq!(band_aria_text("VHF"), "VHF 波段频点");
  assert_eq!(plates_aria_text("HF"), "HF 频点清单");
  assert_eq!(band_use_text("VHF"), "应急呼叫常用");
  assert_eq!(band_use_text("HF"), "应急通信常用 · LSB");
  // 波段条数之和等于频率条数。
  assert_eq!(
    (0..emcomm_freq_count()).count(),
    emcomm_band_freq_count("VHF") + emcomm_band_freq_count("UHF") + emcomm_band_freq_count("HF")
  );
  // 复用的占位符模板能在当前语言下替换。
  assert_eq!(
    tf("knowledge.ft8-modes-meta", &["A", "B"]),
    format!("{} + {}", "A", "B")
  );
  assert_eq!(tp("knowledge.rt-band-count", 3, &["3"]), "3 个波段");
}

/// 读者需要的读图 / 口径提示保留：警示条不是完整波段规划、摘词只用于扫读、五律不是步骤。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.emcomm-orgs-foot").contains("不表示组织规模"));
  assert!(t("knowledge.emcomm-field-foot").contains("不表示拓扑"));
  assert!(t("knowledge.emcomm-sheet-note").contains("不是需要填写的表单"));
  assert!(t("knowledge.emcomm-freq-foot").contains("/bandplan"));
  assert!(t("knowledge.emcomm-caveat-text").contains("不是完整波段规划"));
  assert!(t("knowledge.emcomm-rules-foot").contains("不表示执行步骤"));
  assert!(t("knowledge.emcomm-scope").contains("本页只收"));
  // 范围说明带两个站内链接占位。
  assert_eq!(t("knowledge.emcomm-scope").matches("{}").count(), 2);
}
