//! 这里只核对词条与显示结果；元数据长度、链位与段数由 core 的测试覆盖。

use ham_web_core::transceiver::{
  BUYING_TIPS, RECEIVER_METRICS, TRANSCEIVER_CONCEPTS, TRX_CONCEPT_META, TRX_RX_NODES,
  TRX_TIP_META, TRX_TX_NODES, transceiver_segment_count,
};

use super::glyph::glyph_markup;
use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.trx-kicker"),
    t("knowledge.trx-title-en"),
    t("knowledge.trx-readpath-spec"),
    t("knowledge.trx-readpath-chain"),
    t("knowledge.trx-readpath-pick"),
    t("knowledge.trx-scope"),
    t("knowledge.trx-rig-title"),
    t("knowledge.trx-rig-shared"),
    t("knowledge.trx-rig-note"),
    t("knowledge.trx-readout-metrics"),
    t("knowledge.trx-readout-concepts"),
    t("knowledge.trx-readout-tips"),
    t("knowledge.bn-readout-segments"),
    t("knowledge.trx-readout-metrics-sub"),
    t("knowledge.trx-readout-concepts-sub"),
    t("knowledge.trx-spec-title"),
    t("knowledge.trx-spec-intro"),
    t("knowledge.trx-fig-range-low"),
    t("knowledge.trx-fig-range-low-text"),
    t("knowledge.trx-fig-range-high"),
    t("knowledge.trx-fig-range-high-text"),
    t("knowledge.trx-fig-range-note"),
    t("knowledge.trx-fig-slope-product"),
    t("knowledge.trx-fig-slope-input-db"),
    t("knowledge.trx-fig-slope-product-db"),
    t("knowledge.trx-fig-slope-note"),
    t("knowledge.trx-concepts-title"),
    t("knowledge.trx-concepts-intro"),
    t("knowledge.trx-buy-title"),
    t("knowledge.trx-buy-intro"),
    t("knowledge.trx-short-expand"),
    t("knowledge.trx-short-budget"),
    t("knowledge.trx-buy-key-use"),
    t("knowledge.trx-buy-key-specs"),
    t("knowledge.trx-buy-key-expand"),
    t("knowledge.trx-buy-key-budget"),
    t("knowledge.trx-chip-local"),
    t("knowledge.trx-chip-hf"),
    t("knowledge.trx-chip-sensitivity"),
    t("knowledge.trx-chip-selectivity"),
    t("knowledge.trx-chip-dynamic-range"),
    t("knowledge.trx-chip-atu"),
    t("knowledge.trx-chip-cat-usb"),
    t("knowledge.trx-chip-sdr"),
    t("knowledge.trx-chip-budget"),
    t("knowledge.anz-scope-label"),
    t("knowledge.meaning"),
    t("common.impact"),
    t("common.uses"),
    t("knowledge.metrics"),
    t("log.antenna"),
    t("knowledge.fl-chain-feedline"),
    t("knowledge.dcm-chain-rx"),
    t("knowledge.dcm-chain-tx"),
    t("knowledge.mdt-role-input"),
    t("diy.band-vhf-uhf"),
    t("knowledge.nvis-trade-far"),
    t("home.prop-power"),
    metric_count_text(),
    concept_count_text(),
    tip_count_text(),
    segment_count_text(),
    intro_text(),
    rig_count_text(),
    rig_aria_text(),
    spec_meta_text(),
    spec_intro_text(),
    concepts_meta_text(),
    concepts_intro_text(),
    buy_meta_text(),
    buy_intro_text(),
    readout_metrics_sub(),
    readout_concepts_sub(),
    readout_tips_sub(),
    readout_strings_sub(),
  ];
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
      "原文",
      "原句",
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
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面自己用的每条新词条与复用词条都能解析。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.trx-kicker",
    "knowledge.trx-title-en",
    "knowledge.trx-count-metrics",
    "knowledge.trx-count-concepts",
    "knowledge.trx-count-tips",
    "knowledge.trx-intro",
    "knowledge.trx-readpath-spec",
    "knowledge.trx-readpath-chain",
    "knowledge.trx-readpath-pick",
    "knowledge.trx-scope",
    "knowledge.trx-rig-title",
    "knowledge.trx-rig-count",
    "knowledge.trx-rig-aria",
    "knowledge.trx-rig-shared",
    "knowledge.trx-rig-note",
    "knowledge.trx-node-demod",
    "knowledge.trx-node-if",
    "knowledge.trx-node-mixer",
    "knowledge.trx-node-image",
    "knowledge.trx-node-frontend",
    "knowledge.trx-node-mic",
    "knowledge.trx-node-driver",
    "knowledge.trx-node-pa",
    "knowledge.trx-node-swr",
    "knowledge.trx-readout-metrics",
    "knowledge.trx-readout-concepts",
    "knowledge.trx-readout-tips",
    "knowledge.trx-readout-metrics-sub",
    "knowledge.trx-readout-concepts-sub",
    "knowledge.trx-readout-strings-sub",
    "knowledge.trx-spec-title",
    "knowledge.trx-spec-meta",
    "knowledge.trx-spec-intro",
    "knowledge.trx-fig-range-low",
    "knowledge.trx-fig-range-low-text",
    "knowledge.trx-fig-range-high",
    "knowledge.trx-fig-range-high-text",
    "knowledge.trx-fig-range-note",
    "knowledge.trx-fig-slope-product",
    "knowledge.trx-fig-slope-input-db",
    "knowledge.trx-fig-slope-product-db",
    "knowledge.trx-fig-slope-note",
    "knowledge.trx-concepts-title",
    "knowledge.trx-concepts-meta",
    "knowledge.trx-concepts-intro",
    "knowledge.trx-station-super",
    "knowledge.trx-station-mirror",
    "knowledge.trx-station-pa",
    "knowledge.trx-station-swr",
    "knowledge.trx-key-super",
    "knowledge.trx-key-mirror",
    "knowledge.trx-key-pa",
    "knowledge.trx-key-swr",
    "knowledge.trx-buy-title",
    "knowledge.trx-buy-intro",
    "knowledge.trx-short-expand",
    "knowledge.trx-short-budget",
    "knowledge.trx-buy-key-use",
    "knowledge.trx-buy-key-specs",
    "knowledge.trx-buy-key-expand",
    "knowledge.trx-buy-key-budget",
    "knowledge.trx-chip-local",
    "knowledge.trx-chip-hf",
    "knowledge.trx-chip-sensitivity",
    "knowledge.trx-chip-selectivity",
    "knowledge.trx-chip-dynamic-range",
    "knowledge.trx-chip-atu",
    "knowledge.trx-chip-cat-usb",
    "knowledge.trx-chip-sdr",
    "knowledge.trx-chip-budget",
    "shell.transceivers",
    "knowledge.receiver-specs-superheterodyne-architecture",
    "knowledge.meaning",
    "common.impact",
    "common.uses",
    "knowledge.metrics",
    "log.antenna",
    "knowledge.fl-chain-feedline",
    "knowledge.dcm-chain-rx",
    "knowledge.dcm-chain-tx",
    "knowledge.mdt-role-input",
    "diy.band-vhf-uhf",
    "knowledge.nvis-trade-far",
    "home.prop-power",
    "knowledge.wspr-segment-count",
    "knowledge.bn-readout-segments",
    "exam.formula-item-count",
    "knowledge.anz-scope-label",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：落点 / 关键行 / 短名 / 摘词 / 站名词条取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in TRX_CONCEPT_META {
    assert_eq!(t(station_key(meta.station)), meta.station);
    assert_eq!(t(concept_key_key(meta.key)), meta.key);
  }
  for meta in TRX_TIP_META {
    assert_eq!(t(short_key(meta.short)), meta.short);
    assert_eq!(t(tip_key_key(meta.key)), meta.key);
    for chip in meta.chips {
      assert_eq!(t(chip_key(chip)), *chip);
    }
  }
  for node in TRX_RX_NODES.iter().chain(TRX_TX_NODES.iter()) {
    assert_eq!(t(node_label_key(node.label)), node.label);
  }
  assert!(!RECEIVER_METRICS.is_empty() && !TRANSCEIVER_CONCEPTS.is_empty());
  assert!(!BUYING_TIPS.is_empty());
}

/// core 的每条落点 / 关键行 / 短名 / 摘词 / 站名都在映射表里显式登记：
/// core 新增条目时在此拦下，不会静默落到兜底词条。
#[test]
fn every_core_label_is_registered() {
  for meta in TRX_CONCEPT_META {
    assert!(
      STATION_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.station),
      "落点「{}」未在 labels.rs 登记",
      meta.station
    );
    assert!(
      CONCEPT_KEY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key),
      "关键行「{}」未在 labels.rs 登记",
      meta.key
    );
  }
  for meta in TRX_TIP_META {
    assert!(
      SHORT_ENTRIES.iter().any(|(name, _)| *name == meta.short),
      "短名「{}」未在 labels.rs 登记",
      meta.short
    );
    assert!(
      TIP_KEY_ENTRIES.iter().any(|(name, _)| *name == meta.key),
      "关键行「{}」未在 labels.rs 登记",
      meta.key
    );
    for chip in meta.chips {
      assert!(
        CHIP_ENTRIES.iter().any(|(name, _)| *name == *chip),
        "摘词「{chip}」未在 labels.rs 登记"
      );
    }
  }
  for node in TRX_RX_NODES.iter().chain(TRX_TX_NODES.iter()) {
    assert!(
      NODE_LABEL_ENTRIES
        .iter()
        .any(|(name, _)| *name == node.label),
      "站名「{}」未在 labels.rs 登记",
      node.label
    );
  }
  for (name, key) in NODE_LABEL_ENTRIES {
    assert_eq!(node_label_key(name), key, "站名映射错位：{name}");
  }
  for (name, key) in STATION_ENTRIES {
    assert_eq!(station_key(name), key, "落点映射错位：{name}");
  }
  for (name, key) in CONCEPT_KEY_ENTRIES {
    assert_eq!(concept_key_key(name), key, "关键行映射错位：{name}");
  }
  for (name, key) in SHORT_ENTRIES {
    assert_eq!(short_key(name), key, "短名映射错位：{name}");
  }
  for (name, key) in TIP_KEY_ENTRIES {
    assert_eq!(tip_key_key(name), key, "关键行映射错位：{name}");
  }
  for (name, key) in CHIP_ENTRIES {
    assert_eq!(chip_key(name), key, "摘词映射错位：{name}");
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(
    metric_count_text(),
    format!("{} 项接收指标", RECEIVER_METRICS.len())
  );
  assert_eq!(
    concept_count_text(),
    format!("{} 个核心概念", TRANSCEIVER_CONCEPTS.len())
  );
  assert_eq!(
    tip_count_text(),
    format!("{} 条选购要点", BUYING_TIPS.len())
  );
  assert_eq!(segment_count_text(), "30 段文字");
  assert_eq!(
    spec_meta_text(),
    format!("{} 项 · 含义 / 影响", RECEIVER_METRICS.len())
  );
  assert_eq!(
    concepts_meta_text(),
    format!("{} 个 · RX C1–C2 / TX C3–C4", TRANSCEIVER_CONCEPTS.len())
  );
  assert_eq!(buy_meta_text(), format!("{} 条", BUYING_TIPS.len()));
  assert_eq!(rig_count_text(), "RX 5 · TX 4");
  assert_eq!(readout_metrics_sub(), "指标 / 含义 / 影响 三字段");
  assert_eq!(
    readout_concepts_sub(),
    "超外差 / 镜像 / 末级功放 / 驻波保护"
  );
  assert_eq!(readout_tips_sub(), "用途 → 指标 → 扩展 → 预算");
  assert_eq!(readout_strings_sub(), "6 × 3 + 4 × 2 + 4");
  assert_eq!(transceiver_segment_count(), 30);
  let intro = intro_text();
  assert!(intro.contains(&format!("{} 项指标", RECEIVER_METRICS.len())));
  assert!(intro.contains(&format!("{} 个概念", TRANSCEIVER_CONCEPTS.len())));
  assert!(intro.contains(&format!("{} 条要点", BUYING_TIPS.len())));
  let aria = rig_aria_text();
  assert!(aria.contains(&format!("{} 站", TRX_RX_NODES.len())));
  assert!(aria.contains(&format!("{} 站", TRX_TX_NODES.len())));
  assert!(spec_intro_text().starts_with(&format!("{} 项指标", RECEIVER_METRICS.len())));
  assert!(concepts_intro_text().starts_with(&format!("{} 个概念", TRANSCEIVER_CONCEPTS.len())));
  assert!(buy_intro_text().starts_with(&format!("{} 条要点", BUYING_TIPS.len())));
}

/// 每站都有站形符号（天线另算），未知键回退为空串而不是拼出坏标记。
#[test]
fn every_node_has_a_glyph() {
  for node in TRX_RX_NODES.iter().chain(TRX_TX_NODES.iter()) {
    assert!(
      !glyph_markup(node.kind).is_empty(),
      "站形符号缺失：{}",
      node.kind
    );
  }
  assert!(!glyph_markup("antenna").is_empty());
  assert!(glyph_markup("unknown").is_empty());
}
