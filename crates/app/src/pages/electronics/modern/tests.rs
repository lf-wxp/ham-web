//! 这里只核对词条与显示结果；派生、计数与出题由 core 的测试覆盖。

use ham_web_core::electronics::{
  CIRCUITS, COMPONENTS, ELECTRONIC_FORMULA_META, ELECTRONIC_LANES, ELECTRONIC_PART_GROUPS,
  ELECTRONIC_PART_META, FORMULAS,
};

use super::labels::*;
use super::part_symbol::symbol_markup;
use crate::i18n::t;

/// 读者文案（导语、读图注、面板口径、识别台口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.el-kicker"),
    t("knowledge.el-title-en"),
    t("knowledge.el-intro"),
    t("knowledge.el-wall-title"),
    t("knowledge.el-wall-note"),
    wall_aria_text(),
    t("knowledge.el-side-note"),
    t("knowledge.el-readout-parts"),
    t("knowledge.el-readout-circuits"),
    t("knowledge.el-readout-formulas"),
    t("knowledge.el-readout-quiz"),
    t("knowledge.el-parts-title"),
    t("knowledge.el-quiz-title"),
    t("knowledge.el-quiz-meta"),
    t("knowledge.el-quiz-kicker"),
    t("knowledge.which-component-matches-this"),
    t("knowledge.el-quiz-feedback-idle"),
    t("knowledge.el-pool-title"),
    pool_note_text(),
    t("knowledge.el-rules-head"),
    t("knowledge.el-states-head"),
    t("knowledge.el-states-key"),
    t("knowledge.el-circuits-title"),
    t("knowledge.el-formulas-title"),
    t("knowledge.el-origin-label"),
    t("knowledge.el-rule-pick-title"),
    t("knowledge.el-rule-options-title"),
    t("knowledge.el-rule-judge-title"),
    t("knowledge.el-rule-count-title"),
    t("knowledge.el-rule-options-body"),
    t("knowledge.el-rule-judge-body"),
    t("knowledge.el-rule-count-body"),
    t("knowledge.el-state-idle-title"),
    t("knowledge.el-state-idle-body"),
    t("knowledge.el-state-right-body"),
    t("knowledge.el-state-wrong-body"),
    part_count_text(),
    circuit_count_text(),
    formula_count_text(),
    segment_count_text(),
    parts_meta_text(),
    circuits_meta_text(),
    formulas_meta_text(),
    quiz_sources_text(),
    pool_count_text(),
    wall_symbols_text(),
    readout_parts_sub(),
    readout_circuits_sub(),
    readout_formulas_sub(),
    readout_quiz_sub(),
    rule_pick_body(),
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
      "COMPONENTS",
      "TOPIC_TOPS",
      "RELATED",
      "ProvenanceNote",
      "呈现派生",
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
    "knowledge.el-kicker",
    "knowledge.el-title-en",
    "knowledge.el-count-parts",
    "knowledge.el-count-circuits",
    "knowledge.el-intro",
    "knowledge.el-readpath-parts",
    "knowledge.el-readpath-symbols",
    "knowledge.el-readpath-circuits",
    "knowledge.el-readpath-formulas",
    "knowledge.el-wall-title",
    "knowledge.el-wall-symbols",
    "knowledge.el-wall-note",
    "knowledge.el-wall-aria",
    "knowledge.el-side-note",
    "knowledge.el-readout-parts",
    "knowledge.el-readout-circuits",
    "knowledge.el-readout-formulas",
    "knowledge.el-readout-quiz",
    "knowledge.el-readout-parts-sub",
    "knowledge.el-readout-circuits-sub",
    "knowledge.el-readout-formulas-sub",
    "knowledge.el-readout-quiz-sub",
    "knowledge.el-parts-title",
    "knowledge.el-parts-meta",
    "knowledge.el-group-passive",
    "knowledge.el-group-semi",
    "knowledge.el-group-mag",
    "knowledge.el-group-passive-hint",
    "knowledge.el-group-semi-hint",
    "knowledge.el-group-mag-hint",
    "knowledge.el-group-count",
    "knowledge.el-quiz-title",
    "knowledge.el-quiz-meta",
    "knowledge.el-quiz-kicker",
    "knowledge.el-quiz-feedback-idle",
    "knowledge.el-quiz-feedback-unavailable",
    "knowledge.el-quiz-sources",
    "knowledge.el-pool-title",
    "knowledge.el-pool-count",
    "knowledge.el-pool-note",
    "knowledge.el-rules-head",
    "knowledge.el-rule-pick-title",
    "knowledge.el-rule-pick-body",
    "knowledge.el-rule-options-title",
    "knowledge.el-rule-options-body",
    "knowledge.el-rule-judge-title",
    "knowledge.el-rule-judge-body",
    "knowledge.el-rule-count-title",
    "knowledge.el-rule-count-body",
    "knowledge.el-states-head",
    "knowledge.el-states-key",
    "knowledge.el-state-idle-title",
    "knowledge.el-state-idle-body",
    "knowledge.el-state-right-body",
    "knowledge.el-state-wrong-body",
    "knowledge.el-circuits-title",
    "knowledge.el-circuits-meta",
    "knowledge.el-lane-connect",
    "knowledge.el-lane-select",
    "knowledge.el-lane-rect",
    "knowledge.el-lane-amp",
    "knowledge.el-lane-connect-hint",
    "knowledge.el-lane-select-hint",
    "knowledge.el-lane-rect-hint",
    "knowledge.el-lane-amp-hint",
    "knowledge.el-lane-count",
    "knowledge.el-formulas-title",
    "knowledge.el-formulas-meta",
    "knowledge.el-origin-label",
    "knowledge.el-ftag-dc",
    "knowledge.el-fnote-ohm",
    "knowledge.el-fnote-power",
    "knowledge.el-fnote-series",
    "knowledge.el-fnote-parallel-1",
    "knowledge.el-fnote-parallel-2",
    "knowledge.el-fnote-resonance",
    "knowledge.el-fnote-rc",
    "knowledge.el-fnote-wavelength",
    "knowledge.el-fnote-db-1",
    "knowledge.el-fnote-db-2",
    "shell.electronics-basics",
    "knowledge.common-components-basic-circuits",
    "knowledge.dcm-formula-count",
    "knowledge.which-component-matches-this",
    "knowledge.wspr-segment-count",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.qcode-alias-sep",
    "learning.correct",
    "exam.correct-answer-prefix",
    "exam.next",
    "exam.correct-label",
    "exam.wrong-label",
    "exam.correct-summary",
    "learning.wrong",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 读数带 `Inline` 版式把量词并进标签。
#[test]
fn readout_labels_fold_the_measure_word() {
  assert_eq!(t("knowledge.el-readout-parts"), "种元件");
  assert_eq!(t("knowledge.el-readout-circuits"), "个电路单元");
  assert_eq!(t("knowledge.el-readout-formulas"), "条公式");
  assert_eq!(t("knowledge.el-readout-quiz"), "个识别台");
}

/// 中文界面下：词条取值与 core 摘词逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for group in ELECTRONIC_PART_GROUPS {
    assert_eq!(t(group_name_key(group.key)), group.name);
    assert_eq!(t(group_hint_key(group.key)), group.hint);
    assert!(!group.en.is_empty());
  }
  for lane in ELECTRONIC_LANES {
    assert_eq!(t(lane_name_key(lane.key)), lane.name);
    assert_eq!(t(lane_hint_key(lane.key)), lane.hint);
    assert!(!lane.en.is_empty());
  }
  for meta in ELECTRONIC_FORMULA_META {
    for (line_index, line) in meta.lines.iter().enumerate() {
      let key = formula_note_key(meta.key, line_index);
      assert!(
        !key.is_empty(),
        "未映射的公式说明：{}#{line_index}",
        meta.key
      );
      assert_eq!(t(key), line.note);
    }
    assert_eq!(formula_tag_text(meta.key, meta.tag), meta.tag);
  }
  for (index, _) in COMPONENTS.iter().enumerate() {
    let group = part_group(index).expect("each component has a group");
    assert!(!group.tone.is_empty());
  }
  for index in 0..CIRCUITS.len() {
    assert!(!circuit_tone(index).is_empty());
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(part_count_text(), format!("{} 元件", COMPONENTS.len()));
  assert_eq!(circuit_count_text(), format!("{} 电路", CIRCUITS.len()));
  assert_eq!(formula_count_text(), format!("{} 公式", FORMULAS.len()));
  assert_eq!(segment_count_text(), "62 段文字");
  assert_eq!(parts_meta_text(), format!("{} 件 · 3 组", COMPONENTS.len()));
  assert_eq!(
    circuits_meta_text(),
    format!("{} 单元 · 4 条泳道", CIRCUITS.len())
  );
  assert_eq!(
    formulas_meta_text(),
    format!("{} 条 · 不含计算器", FORMULAS.len())
  );
  assert_eq!(quiz_sources_text(), format!("{} 题源", COMPONENTS.len()));
  assert_eq!(pool_count_text(), format!("{} 种元件", COMPONENTS.len()));
  assert_eq!(wall_symbols_text(), format!("{} 个符号", COMPONENTS.len()));
  assert_eq!(readout_parts_sub(), "3 无源 · 4 半导体 · 3 磁与保护");
  assert_eq!(readout_circuits_sub(), "4 组 · 连接 / 选频 / 整流 / 放大");
  assert_eq!(readout_formulas_sub(), "欧姆 · 功率 · 谐振 · RC · λ · dB");
  assert_eq!(
    readout_quiz_sub(),
    format!("{} 题源 · 四选一 · 计数只在内存", COMPONENTS.len())
  );
  assert_eq!(
    rule_pick_body(),
    format!(
      "从 {} 种元件里随机抽 1 种，题面给出它的符号与单位。",
      COMPONENTS.len()
    )
  );
  assert_eq!(
    pool_note_text(),
    format!(
      "{} 种元件都可能出题：题面取自「符号 / 单位」列，选项只取元件名。",
      COMPONENTS.len()
    )
  );
  assert_eq!(
    wall_aria_text(),
    format!(
      "{} 种元件的通用符号：电阻、电容、电感、二极管、发光二极管、三极管、场效应管、变压器、晶振、保险丝",
      COMPONENTS.len()
    )
  );
}

/// core 的每个符号键都有非空 SVG 路径；未知键静默返回空串（不 panic）。
#[test]
fn every_core_symbol_has_markup() {
  for meta in ELECTRONIC_PART_META {
    assert!(
      !symbol_markup(meta.symbol).is_empty(),
      "缺少符号路径：{}",
      meta.symbol
    );
  }
  assert!(symbol_markup("missing").is_empty());
}
