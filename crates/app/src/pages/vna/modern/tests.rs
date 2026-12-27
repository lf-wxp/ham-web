//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::BTreeSet;

use ham_web_core::vna::{VNA_CONCEPT_META, VNA_RECAL, VNA_SOLT, VNA_STEP_META, VNA_USE_META};

use super::READPATH;
use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.vna-intro"),
    t("knowledge.vna-scope"),
    t("knowledge.vna-bench-title"),
    t("knowledge.vna-bench-note"),
    t("knowledge.vna-bench-aria"),
    t("knowledge.vna-params-title"),
    t("knowledge.vna-params-intro"),
    t("knowledge.vna-screen-title"),
    t("knowledge.vna-screen-note"),
    t("knowledge.vna-screen-aria"),
    t("knowledge.vna-screen-legend-aria"),
    t("knowledge.vna-cal-title"),
    t("knowledge.vna-cal-intro"),
    t("knowledge.vna-gate-title"),
    t("knowledge.vna-solt-aria"),
    t("knowledge.vna-triggers-head"),
    t("knowledge.vna-proc-title"),
    t("knowledge.vna-proc-intro"),
    t("knowledge.vna-duts-title"),
    t("knowledge.vna-duts-intro"),
    t("knowledge.vna-dut-key-aria"),
    t("knowledge.vna-readout-params"),
    t("knowledge.vna-readout-standards"),
    t("knowledge.vna-readout-steps"),
    t("knowledge.vna-readout-uses"),
    concept_count_text(),
    step_count_text(),
    use_count_text(),
    segment_count_text(),
    params_meta_text(),
    cal_meta_text(),
    proc_meta_text(),
    duts_meta_text(),
    readout_params_sub(),
    readout_standards_sub(),
    readout_steps_sub(),
    readout_uses_sub(),
  ];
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
      "原文",
      "TOPIC_TOPS",
      "RELATED",
      "ProvenanceNote",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面自己用的每条新词条与复用词条在三语里都能解析。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.vna-kicker",
    "knowledge.vna-title-en",
    "knowledge.vna-count-steps",
    "knowledge.vna-count-uses",
    "knowledge.vna-intro",
    "knowledge.vna-scope",
    "knowledge.vna-readpath-params",
    "knowledge.vna-readpath-steps",
    "knowledge.vna-readpath-read",
    "knowledge.vna-bench-title",
    "knowledge.vna-bench-note",
    "knowledge.vna-bench-aria",
    "knowledge.vna-word-reflect",
    "knowledge.vna-word-transmit",
    "knowledge.vna-word-port-match",
    "knowledge.vna-word-gain-loss",
    "knowledge.vna-readout-params",
    "knowledge.vna-readout-standards",
    "knowledge.vna-readout-steps",
    "knowledge.vna-readout-uses",
    "knowledge.vna-params-title",
    "knowledge.vna-params-meta",
    "knowledge.vna-params-intro",
    "knowledge.vna-screen-title",
    "knowledge.vna-screen-legend-s11",
    "knowledge.vna-screen-legend-s21",
    "knowledge.vna-screen-legend-min",
    "knowledge.vna-screen-legend-aria",
    "knowledge.vna-screen-note",
    "knowledge.vna-screen-aria",
    "knowledge.vna-concept-instrument-key",
    "knowledge.vna-concept-s11-key",
    "knowledge.vna-concept-rl-key",
    "knowledge.vna-concept-cal-key",
    "knowledge.vna-cal-title",
    "knowledge.vna-cal-meta",
    "knowledge.vna-cal-intro",
    "knowledge.vna-gate-title",
    "knowledge.vna-solt-aria",
    "knowledge.vna-solt-load",
    "knowledge.vna-solt-thru",
    "knowledge.vna-gate-flag-ecal",
    "knowledge.vna-gate-flag-error",
    "knowledge.vna-gate-flag-premise",
    "knowledge.vna-triggers-head",
    "knowledge.vna-recal-warmup",
    "knowledge.vna-recal-frequency",
    "knowledge.vna-recal-cable",
    "knowledge.vna-word-calibrate",
    "knowledge.vna-word-recalibrate",
    "knowledge.vna-proc-title",
    "knowledge.vna-proc-meta",
    "knowledge.vna-proc-intro",
    "knowledge.vna-step-cal-tag",
    "knowledge.vna-step-cal-short",
    "knowledge.vna-step-antenna-tag",
    "knowledge.vna-step-antenna-short",
    "knowledge.vna-step-filter-tag",
    "knowledge.vna-step-filter-short",
    "knowledge.vna-step-feedline-tag",
    "knowledge.vna-step-feedline-short",
    "knowledge.vna-step-read-tag",
    "knowledge.vna-step-read-short",
    "knowledge.vna-step-word-filter",
    "knowledge.vna-step-word-amp",
    "knowledge.fl-chain-balun",
    "knowledge.vna-duts-title",
    "knowledge.vna-duts-meta",
    "knowledge.vna-duts-intro",
    "knowledge.vna-dut-key-aria",
    "knowledge.vna-key-s11",
    "knowledge.vna-key-s21",
    "knowledge.vna-key-read",
    "knowledge.vna-key-mode",
    "knowledge.vna-key-balance",
    "knowledge.anz-scope-label",
    "knowledge.anz-tip-cal",
    "knowledge.anz-read-label",
    "knowledge.at-sweep-flag",
    "knowledge.mdm-concept-count",
    "knowledge.wspr-segment-count",
    "knowledge.fl-chain-feedline",
    "knowledge.target",
    "knowledge.main-indicator",
    "knowledge.significance",
    "knowledge.common-measurement-targets",
    "tools.stub-match-short",
    "tools.stub-match-open",
    "log.antenna",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 读数带在 `Inline` 版式下把量词并进标签，中文读作 `项 S 参数 / 件校准件 / 步测量流程 / 类测量对象`。
#[test]
fn readout_labels_fold_the_measure_word() {
  assert_eq!(t("knowledge.vna-readout-params"), "项 S 参数");
  assert_eq!(t("knowledge.vna-readout-standards"), "件校准件");
  assert_eq!(t("knowledge.vna-readout-steps"), "步测量流程");
  assert_eq!(t("knowledge.vna-readout-uses"), "类测量对象");
}

/// 中文界面下：词条取值与 core 摘词逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in VNA_CONCEPT_META {
    assert_eq!(t(concept_short_key(meta.slot)), meta.short);
  }
  for meta in VNA_STEP_META {
    assert_eq!(t(step_tag_key(meta.slot)), meta.tag);
    assert_eq!(t(step_short_key(meta.slot)), meta.short);
    assert_eq!(t(step_word_key(meta.slot)), meta.word);
  }
  for solt in VNA_SOLT {
    assert_eq!(t(solt_word_key(solt.key)), solt.cn);
  }
  for trigger in VNA_RECAL {
    assert_eq!(t(recal_word_key(trigger.key)), trigger.word);
    assert_eq!(t(recal_action_key(trigger.key)), trigger.action);
  }
  for meta in VNA_USE_META {
    assert!(!meta.en.is_empty());
    assert!(!t(use_word_key(meta.key)).is_empty());
  }
  assert_eq!(t(param_word_key("s11")), "反射");
  assert_eq!(t(param_word_key("s21")), "传输");
}

/// 不同的 core 摘词不会撞到同一个回退词条。
#[test]
fn distinct_core_keys_never_share_a_fallback_label() {
  let unique = |keys: Vec<&'static str>| {
    let mut seen = BTreeSet::new();
    for key in keys {
      assert!(seen.insert(key), "词条键重复（疑似回退到默认键）：{key}");
    }
  };
  unique(
    VNA_CONCEPT_META
      .iter()
      .map(|m| concept_short_key(m.slot))
      .collect(),
  );
  unique(VNA_STEP_META.iter().map(|m| step_tag_key(m.slot)).collect());
  unique(
    VNA_STEP_META
      .iter()
      .map(|m| step_short_key(m.slot))
      .collect(),
  );
  unique(
    VNA_STEP_META
      .iter()
      .map(|m| step_word_key(m.slot))
      .collect(),
  );
  unique(VNA_SOLT.iter().map(|m| solt_word_key(m.key)).collect());
  unique(VNA_RECAL.iter().map(|m| recal_word_key(m.key)).collect());
  unique(
    ["s11", "s21"]
      .iter()
      .map(|slot| param_word_key(slot))
      .collect(),
  );
  unique(
    VNA_USE_META
      .iter()
      .map(|meta| use_word_key(meta.key))
      .collect(),
  );
  assert_eq!(recal_action_key("warmup"), "knowledge.vna-word-calibrate");
  assert_eq!(
    recal_action_key("frequency"),
    "knowledge.vna-word-recalibrate"
  );
}

#[test]
fn counts_and_sub_texts_derive_from_the_core_tables() {
  assert_eq!(concept_count_text(), "5 概念");
  assert_eq!(step_count_text(), "5 流程");
  assert_eq!(use_count_text(), "5 对象");
  assert_eq!(segment_count_text(), "35 段文字");
  assert_eq!(params_meta_text(), "4 条概念 · 2 项 S 参数");
  assert_eq!(cal_meta_text(), "2 条 · SOLT 四件套");
  assert_eq!(proc_meta_text(), "4 步 · 4 张示意图");
  assert_eq!(duts_meta_text(), "5 行 × 3 字段");
  assert_eq!(readout_params_sub(), "S11 反射 / S21 传输");
  assert_eq!(readout_standards_sub(), "短路/开路/负载/直通");
  assert_eq!(readout_steps_sub(), "校准 → 天线 → 滤波器 → 馈线 → 读数");
  assert_eq!(readout_uses_sub(), "天线 / 滤波器 / 馈线 / 放大器 / 巴伦");
}

#[test]
fn readpath_and_tones_follow_the_design_order() {
  assert_eq!(
    READPATH.map(|(no, _, tone)| (no, tone)),
    [
      ("01", "accent"),
      ("02", "gold"),
      ("03", "green"),
      ("04", "violet"),
    ]
  );
  assert_eq!(super::READOUT_TONES, ["blue", "gold", "green", "violet"]);
  assert_eq!(
    VNA_CONCEPT_META.map(|meta| meta.tone),
    ["accent", "blue", "green", "violet", "gold"]
  );
  assert_eq!(
    VNA_STEP_META.map(|meta| meta.tone),
    ["gold", "blue", "green", "blue", "violet"]
  );
  assert_eq!(
    VNA_USE_META.map(|meta| meta.tone),
    ["blue", "green", "blue", "green", "violet"]
  );
}
