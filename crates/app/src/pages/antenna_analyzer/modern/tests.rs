//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::BTreeSet;

use ham_web_core::antenna_analyzer::{
  ANALYZER_CONCEPT_META, ANALYZER_TIP_META, ANALYZER_TOOL_META, ANALYZER_TOOLS, ANALYZER_USE_META,
  ANALYZER_USES, SMITH_CONCEPTS,
};

use super::READPATH;
use super::labels::*;
use crate::i18n::t;

/// 读者文案（范围说明、导语、读图注、面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.anz-intro"),
    t("knowledge.anz-scope"),
    t("knowledge.anz-plate-title"),
    t("knowledge.anz-plate-note"),
    t("knowledge.anz-plate-aria"),
    t("knowledge.anz-concepts-aria"),
    t("knowledge.anz-tools-title"),
    t("knowledge.anz-tools-intro"),
    t("knowledge.anz-read-label"),
    t("knowledge.anz-select-label"),
    t("knowledge.anz-chart-title"),
    t("knowledge.anz-chart-head"),
    t("knowledge.anz-chart-intro"),
    t("knowledge.anz-chart-note"),
    t("knowledge.anz-chart-aria"),
    t("knowledge.anz-chart-read-aria"),
    t("knowledge.anz-uses-title"),
    t("knowledge.anz-uses-intro"),
    t("knowledge.anz-uses-aria"),
    t("knowledge.anz-tips-title"),
    t("knowledge.anz-tips-intro"),
    t("knowledge.amt-tips-aria"),
    t("knowledge.anz-sweep-note"),
    t("knowledge.anz-sweep-aria"),
    t("knowledge.at-sweep-legend-aria"),
    t("knowledge.anz-readout-tools"),
    t("knowledge.fl-readout-concepts"),
    t("knowledge.anz-readout-uses"),
    t("knowledge.bn-readout-tips"),
    t("knowledge.anz-chart-concepts-aria"),
    tool_guide_text(),
    tools_meta_text(),
    chart_meta_text(),
    uses_meta_text(),
    tips_meta_text(),
    readout_tools_sub(),
    readout_concepts_sub(),
    readout_uses_sub(),
    readout_tips_sub(),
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
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面自己用的每条词条在三语里都能解析。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.anz-kicker",
    "knowledge.anz-title-en",
    "knowledge.anz-count-tools",
    "knowledge.anz-count-uses",
    "knowledge.anz-tools-meta",
    "knowledge.anz-chart-meta",
    "knowledge.anz-uses-meta",
    "knowledge.anz-tips-meta",
    "knowledge.anz-intro",
    "knowledge.anz-scope",
    "knowledge.anz-scope-label",
    "knowledge.anz-readpath-tools",
    "knowledge.anz-readpath-chart",
    "knowledge.anz-readpath-uses",
    "knowledge.anz-readpath-tips",
    "knowledge.anz-plate-title",
    "knowledge.anz-plate-note",
    "knowledge.anz-plate-aria",
    "knowledge.anz-concepts-aria",
    "knowledge.anz-tools-title",
    "knowledge.anz-tools-intro",
    "knowledge.anz-read-label",
    "knowledge.anz-select-label",
    "knowledge.anz-tool-vna-abbr",
    "knowledge.anz-tool-analyzer-abbr",
    "knowledge.anz-tool-vna-short",
    "knowledge.anz-tool-vna-read",
    "knowledge.anz-tool-analyzer-read",
    "knowledge.anz-tool-swr-read",
    "knowledge.anz-tool-vna-use",
    "knowledge.anz-tool-analyzer-use",
    "knowledge.anz-tool-swr-use",
    "knowledge.anz-tool-guide",
    "knowledge.anz-word-chart",
    "knowledge.anz-word-center",
    "knowledge.anz-word-swr-ring",
    "knowledge.anz-word-reactance",
    "knowledge.anz-word-impedance-kind",
    "knowledge.anz-concept-chart-short",
    "knowledge.anz-concept-center-short",
    "knowledge.anz-concept-swr-short",
    "knowledge.anz-concept-reactance-short",
    "knowledge.anz-chart-title",
    "knowledge.anz-chart-head",
    "knowledge.anz-chart-intro",
    "knowledge.anz-chart-note",
    "knowledge.anz-chart-aria",
    "knowledge.anz-chart-read-aria",
    "knowledge.anz-uses-title",
    "knowledge.anz-uses-intro",
    "knowledge.anz-uses-aria",
    "knowledge.anz-use-resonance-read",
    "knowledge.anz-use-bandwidth-read",
    "knowledge.anz-use-reactance-read",
    "knowledge.anz-use-feedline-read",
    "knowledge.anz-sweep-legend-resonance",
    "knowledge.anz-sweep-legend-band",
    "knowledge.anz-sweep-note",
    "knowledge.anz-sweep-aria",
    "knowledge.anz-tips-title",
    "knowledge.anz-tips-intro",
    "knowledge.anz-tip-cal",
    "knowledge.anz-tip-env",
    "knowledge.anz-tip-trim",
    "knowledge.anz-tip-noise",
    "knowledge.anz-tag-trim",
    "knowledge.anz-tag-noise",
    "knowledge.anz-readout-tools",
    "knowledge.anz-readout-uses",
    "knowledge.anz-chart-concepts-aria",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 读数带在 `Inline` 版式下把单位并进标签（设计板是「数字 + 单位 + 标签」），
/// 中文读作 `3 类工具 / 4 条概念 / 4 条应用 / 4 条要点`。
#[test]
fn readout_labels_fold_the_measure_word() {
  assert_eq!(t("knowledge.anz-readout-tools"), "类工具");
  assert_eq!(t("knowledge.fl-readout-concepts"), "条概念");
  assert_eq!(t("knowledge.anz-readout-uses"), "条应用");
  assert_eq!(t("knowledge.bn-readout-tips"), "条要点");
}

/// 中文界面下：词条取值与 core 摘词逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in ANALYZER_TOOL_META {
    assert_eq!(t(tool_read_key(meta.key)), meta.read);
    assert_eq!(t(tool_use_key(meta.key)), meta.use_hint);
    assert_eq!(t(tool_abbr_key(meta.abbr)), meta.abbr);
    assert_eq!(t(tool_short_key(meta.short)), meta.short);
  }
  for meta in ANALYZER_CONCEPT_META {
    assert_eq!(t(concept_word_key(meta.word)), meta.word);
    assert_eq!(t(concept_short_key(meta.short)), meta.short);
  }
  for meta in ANALYZER_USE_META {
    assert_eq!(t(use_word_key(meta.word)), meta.word);
    assert_eq!(t(use_read_key(meta.read)), meta.read);
  }
  for meta in ANALYZER_TIP_META {
    assert_eq!(t(tip_name_key(meta.name)), meta.name);
    if let Some(key) = tip_tag_key(meta.tag) {
      assert_eq!(t(key), meta.tag);
    }
  }
  assert_eq!(tip_tag_key("SOL"), None);
  assert_eq!(tip_tag_text("SOL"), "SOL");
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
    ANALYZER_TOOL_META
      .iter()
      .map(|m| tool_read_key(m.key))
      .collect(),
  );
  unique(
    ANALYZER_TOOL_META
      .iter()
      .map(|m| tool_use_key(m.key))
      .collect(),
  );
  unique(
    ANALYZER_TOOL_META
      .iter()
      .map(|m| tool_abbr_key(m.abbr))
      .collect(),
  );
  unique(
    ANALYZER_TOOL_META
      .iter()
      .map(|m| tool_short_key(m.short))
      .collect(),
  );
  unique(
    ANALYZER_CONCEPT_META
      .iter()
      .map(|m| concept_word_key(m.word))
      .collect(),
  );
  unique(
    ANALYZER_CONCEPT_META
      .iter()
      .map(|m| concept_short_key(m.short))
      .collect(),
  );
  unique(
    ANALYZER_USE_META
      .iter()
      .map(|m| use_word_key(m.word))
      .collect(),
  );
  unique(
    ANALYZER_USE_META
      .iter()
      .map(|m| use_read_key(m.read))
      .collect(),
  );
  unique(
    ANALYZER_TIP_META
      .iter()
      .map(|m| tip_name_key(m.name))
      .collect(),
  );
  unique(
    ANALYZER_TIP_META
      .iter()
      .filter_map(|m| tip_tag_key(m.tag))
      .collect(),
  );
}

#[test]
fn counts_and_sub_texts_derive_from_the_core_tables() {
  assert_eq!(ANALYZER_TOOLS.len(), 3);
  assert_eq!(SMITH_CONCEPTS.len(), 4);
  assert_eq!(ANALYZER_USES.len(), 4);
  assert_eq!(tool_count_text(), "3 工具");
  assert_eq!(concept_count_text(), "4 概念");
  assert_eq!(use_count_text(), "4 个应用");
  assert_eq!(tip_count_text(), "4 要点");
  assert_eq!(segment_count_text(), "29 段文字");
  assert_eq!(tools_meta_text(), "3 类工具 · 三种测量位置");
  assert_eq!(chart_meta_text(), "4 条概念 · Γ 平面几何示意");
  assert_eq!(uses_meta_text(), "4 条 · 扫频与单点测量");
  assert_eq!(tips_meta_text(), "4 条 · 测量条件");
  assert_eq!(readout_tools_sub(), "VNA / 天分仪 / 驻波表");
  assert_eq!(
    readout_concepts_sub(),
    "圆图 / 圆心 / 等驻波圆 / 感性与容性"
  );
  assert_eq!(readout_uses_sub(), "谐振 / 带宽 / 阻抗性质 / 馈线");
  assert_eq!(readout_tips_sub(), "先校准 / 远离金属 / 边调边扫 / 选带宽");
  assert_eq!(
    tool_guide_text(),
    "看阻抗与圆图 → NanoVNA；只扫驻波与谐振 → 天分仪；在线监视匹配 → 驻波表。"
  );
}

#[test]
fn readpath_and_tones_follow_the_design_order() {
  assert_eq!(
    READPATH.map(|(no, _, tone)| (no, tone)),
    [
      ("01", "blue"),
      ("02", "accent"),
      ("03", "green"),
      ("04", "gold"),
    ]
  );
  assert_eq!(super::READOUT_TONES, ["blue", "accent", "green", "gold"]);
  assert_eq!(
    ANALYZER_TOOL_META.map(|meta| meta.tone),
    ["blue", "accent", "gold"]
  );
  assert_eq!(
    ANALYZER_CONCEPT_META.map(|meta| meta.tone),
    ["blue", "accent", "gold", "green"]
  );
  assert_eq!(
    ANALYZER_USE_META.map(|meta| meta.tone),
    ["blue", "green", "accent", "gold"]
  );
  assert_eq!(
    ANALYZER_TIP_META.map(|meta| meta.tone),
    ["blue", "green", "accent", "gold"]
  );
}
