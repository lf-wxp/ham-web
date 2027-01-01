//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::qrp::{
  QRP_CONCEPT_META, QRP_RIG_META, QRP_TIER_META, QRP_TIP_META, QRP_TIPS, qrp_item_count,
  qrp_segment_count, qrp_tier_amount, qrp_tier_number,
};

use super::labels::*;
use crate::i18n::t;

/// 页面用到的三语词条都能解析。
const PAGE_KEYS: &[&str] = &[
  "knowledge.qrp-kicker",
  "knowledge.qrp-title-mod",
  "knowledge.qrp-count-rigs",
  "knowledge.qrp-scope",
  "knowledge.qrp-crest-aria",
  "knowledge.qrp-crest-head",
  "knowledge.qrp-crest-cw",
  "knowledge.qrp-crest-ssb",
  "knowledge.qrp-crest-qrpp",
  "knowledge.qrp-crest-derate",
  "knowledge.qrp-crest-note",
  "knowledge.qrp-power-title",
  "knowledge.qrp-power-meta",
  "knowledge.qrp-ladder-aria",
  "knowledge.qrp-tier-qrpp-name",
  "knowledge.qrp-tier-cw-name",
  "knowledge.qrp-tier-ssb-name",
  "knowledge.qrp-tier-derate-name",
  "knowledge.qrp-tier-qrpp-note",
  "knowledge.qrp-tier-trad-note",
  "knowledge.qrp-tier-derate-note",
  "knowledge.qrp-power-foot",
  "knowledge.qrp-prop-title",
  "knowledge.qrp-prop-meta",
  "knowledge.qrp-prop-lead",
  "knowledge.qrp-modes-aria",
  "knowledge.qrp-spots-aria",
  "knowledge.qrp-plate-label",
  "knowledge.qrp-prop-foot",
  "knowledge.qrp-kit-title",
  "knowledge.qrp-kit-meta",
  "knowledge.qrp-kit-aria",
  "knowledge.qrp-key-battery",
  "knowledge.qrp-key-derate",
  "knowledge.qrp-key-low-cost",
  "knowledge.qrp-key-soldering",
  "knowledge.qrp-key-full-size",
  "knowledge.qrp-key-light",
  "knowledge.qrp-key-discharge",
  "knowledge.qrp-key-efficiency",
  "knowledge.qrp-kit-foot",
  "knowledge.qrp-tips-title",
  "knowledge.qrp-tips-meta",
  "knowledge.qrp-tag-report",
  "knowledge.qrp-tag-awards",
  "knowledge.qrp-tips-foot",
  "knowledge.the-qrp-mindset-operating",
  "exam.confusables-concepts-count",
  "knowledge.cw-tip-count",
  "knowledge.at-fig-resonance",
  "rpg.station-propagation",
  "log.mode",
  "contest.power",
  "shell.qrp-title",
  "shell.operating-practice",
  "shell.sota-pota",
  "shell.transceivers",
];

/// 读者文案（范围说明、读图注与面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    concept_count_text(),
    rig_count_text(),
    tip_count_text(),
    power_meta_text(),
    prop_meta_text(),
    kit_meta_text(),
    tips_meta_text(),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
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
}

/// 中文界面下：功率档、摘词、短标签与读数标签的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in QRP_TIER_META {
    assert_eq!(tier_name_text(meta.name), meta.name);
    assert_eq!(tier_note_text(meta.note), meta.note);
  }
  for meta in QRP_RIG_META {
    for key in meta.keys {
      assert_eq!(rig_key_text(key), *key);
    }
    if let Some(lead) = meta.lead {
      assert_eq!(rig_key_text(lead), lead);
    }
  }
  for meta in QRP_TIP_META {
    assert_eq!(tip_tag_text(meta.tag), meta.tag);
  }
  for meta in QRP_CONCEPT_META {
    for &(label, _) in meta.read {
      assert_eq!(read_label_text(label), label);
    }
  }
  // 未知值原样回落。
  assert_eq!(tier_name_text("未知档"), "未知档");
  assert_eq!(rig_key_text("未知词"), "未知词");
  assert_eq!(read_label_text("CW"), "CW");
}

/// 映射表覆盖 core 的每一条摘词 / 短标签，且键都登记在页面词条表里。
#[test]
fn every_core_label_is_registered() {
  for meta in QRP_TIER_META {
    assert!(TIER_NAME_ENTRIES.iter().any(|&(v, _)| v == meta.name));
    assert!(TIER_NOTE_ENTRIES.iter().any(|&(v, _)| v == meta.note));
  }
  for meta in QRP_RIG_META {
    for key in meta.keys {
      assert!(RIG_KEY_ENTRIES.iter().any(|&(v, _)| v == *key));
    }
    if let Some(lead) = meta.lead {
      assert!(RIG_KEY_ENTRIES.iter().any(|&(v, _)| v == lead));
    }
  }
  for meta in QRP_TIP_META {
    assert!(TIP_TAG_ENTRIES.iter().any(|&(v, _)| v == meta.tag));
  }
  for meta in QRP_CONCEPT_META {
    for &(label, _) in meta.read {
      if label.contains('功') {
        assert!(READ_LABEL_ENTRIES.iter().any(|&(v, _)| v == label));
      }
    }
  }
  // 只有第 1 条总则带 lead；至少有一条平行要点。
  assert_eq!(QRP_TIP_META.iter().filter(|meta| meta.lead).count(), 1);
  assert!(QRP_TIPS.len() > 1);
}

/// 页头计数、面板口径与页头读数都由源表长度 / 元数据派生。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(qrp_item_count(), 13);
  assert_eq!(qrp_segment_count(), 22);
  assert!(
    concept_count_text().contains('5'),
    "{}",
    concept_count_text()
  );
  assert!(rig_count_text().contains('4'), "{}", rig_count_text());
  assert!(tip_count_text().contains('4'), "{}", tip_count_text());
  assert!(power_meta_text().contains('4'), "{}", power_meta_text());
  assert!(power_meta_text().contains('3'), "{}", power_meta_text());
  assert!(prop_meta_text().contains('2'), "{}", prop_meta_text());
  assert!(kit_meta_text().contains('4'), "{}", kit_meta_text());
  assert!(tips_meta_text().contains('4'), "{}", tips_meta_text());
  // 页头功率读数：主读数 5 W，列表 10 W / 1 W / 20 W。
  assert_eq!(qrp_tier_number(1), "5");
  assert_eq!(qrp_tier_amount(2), "10 W");
  assert_eq!(qrp_tier_amount(0), "1 W");
  assert_eq!(qrp_tier_amount(3), "20 W");
}

/// 读者需要的读图 / 口径提示保留：四档不是线性刻度、频点不是波段规划、摘词不是清单、要点不是步骤。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.qrp-power-foot").contains("不是线性刻度"));
  assert!(t("knowledge.qrp-power-foot").contains("不是实测功率"));
  assert!(t("knowledge.qrp-prop-foot").contains("/bandplan"));
  assert!(t("knowledge.qrp-kit-foot").contains("不是必买清单"));
  assert!(t("knowledge.qrp-tips-foot").contains("不表示先后步骤"));
  assert!(t("knowledge.qrp-scope").contains("本页只收"));
  // 范围说明带三个站内链接占位。
  assert_eq!(t("knowledge.qrp-scope").matches("{}").count(), 3);
}
