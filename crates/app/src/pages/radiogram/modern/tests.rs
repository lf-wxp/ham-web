//! 这里只核对词条与显示结果；样例派生与元数据长度由 core 的测试覆盖。

use ham_web_core::radiogram_knowledge::{
  HX_TABLE, ICS213_FIELDS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE, RADIOGRAM_CONCEPTS,
  RADIOGRAM_FORMATS, RADIOGRAM_TIPS, SAMPLE_TEXT_GROUPS, sample_group_counts, sample_radiogram,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、索引、面板口径、脚注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.rg-kicker"),
    t("knowledge.rg-title-en"),
    t("knowledge.rg-scope-lead"),
    t("knowledge.rg-scope-link"),
    t("knowledge.rg-scope-tail"),
    t("knowledge.rg-index-label"),
    t("knowledge.rg-index-nav"),
    t("knowledge.rg-index-formats"),
    t("knowledge.rg-index-nts"),
    t("knowledge.rg-index-preamble"),
    t("knowledge.rg-index-ics"),
    t("knowledge.rg-formats-title"),
    t("knowledge.rg-format-nts-tag"),
    t("knowledge.rg-format-ics-tag"),
    t("knowledge.rg-format-structure"),
    t("knowledge.rg-format-nts-structure"),
    t("knowledge.rg-format-nts-use"),
    t("knowledge.rg-format-nts-link"),
    t("knowledge.rg-format-ics-structure"),
    t("knowledge.rg-format-ics-use"),
    t("knowledge.rg-format-ics-link"),
    t("knowledge.rg-axis-tag"),
    t("knowledge.rg-axis-aria"),
    t("knowledge.rg-nts-title"),
    t("knowledge.rg-nts-bar"),
    t("knowledge.rg-sample-tag"),
    t("knowledge.rg-zone-preamble"),
    t("knowledge.rg-slot-unused"),
    t("knowledge.rg-preamble-sheet-note"),
    t("knowledge.rg-address-note"),
    t("knowledge.rg-bt-note"),
    t("knowledge.rg-group-word"),
    t("knowledge.rg-group-num"),
    t("knowledge.rg-text-note"),
    t("knowledge.rg-check-kicker"),
    t("knowledge.rg-check-eq"),
    t("knowledge.rg-rule-count-label"),
    t("knowledge.rg-rule-count-text"),
    t("knowledge.rg-rule-where-label"),
    t("knowledge.rg-rule-where-text"),
    t("knowledge.rg-rule-x-label"),
    t("knowledge.rg-rule-x-text"),
    t("knowledge.rg-nts-foot"),
    t("knowledge.rg-preamble-title"),
    t("knowledge.rg-preamble-meta-required"),
    t("knowledge.rg-preamble-meta-optional"),
    t("knowledge.rg-legend-aria"),
    t("knowledge.rg-legend-required"),
    t("knowledge.rg-legend-auto"),
    t("knowledge.rg-legend-optional"),
    t("knowledge.rg-badge-auto"),
    t("knowledge.rg-preamble-foot"),
    t("knowledge.rg-precedence-title"),
    t("knowledge.rg-precedence-meta-note"),
    t("knowledge.rg-prio-emergency-note"),
    t("knowledge.rg-prio-rank-p"),
    t("knowledge.rg-prio-rank-w"),
    t("knowledge.rg-prio-rank-r"),
    t("knowledge.rg-hx-title"),
    t("knowledge.rg-ics-title"),
    t("knowledge.rg-ics-sheet-kicker"),
    t("knowledge.rg-ics-sheet-title"),
    t("knowledge.rg-ics-sheet-count"),
    t("knowledge.rg-ics-exit-link"),
    t("knowledge.rg-ics-exit-note"),
    t("knowledge.amt-fact-use"),
    t("common.required"),
    t("common.optional"),
    t("shell.settings-live-bg-auto"),
    t("morse.stat-punctuation"),
    t("knowledge.rst-jump-aria"),
    format_count_text(),
    preamble_count_text(),
    precedence_count_text(),
    hx_count_text(),
    ics_count_text(),
    tip_count_text(),
    groups_count_text(),
    head_sample_note_text(),
    sheet_aria_text(),
    sample_check_text(),
    check_eq_text(),
    preamble_meta_text(),
    legend_required_text(),
    legend_auto_text(),
    legend_optional_text(),
    formats_meta_text(),
    index_sections_text(),
    index_fields_text(),
    nts_meta_text(),
    sample_groups_text(),
    precedence_meta_text(),
    hx_meta_text(),
    ics_meta_text(),
    ics_sheet_count_text(),
    ics_grid_aria_text(),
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
      "呈现派生",
      "设计标注",
      "独立路由",
      "不写 URL",
      "不落盘",
      "原文",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 英文 / 西班牙语词典里的本页词条同样不得残留设计期说明（来源 / 派生 / 数据契约）。
///
/// `t()` 只认当前语言（单测停在中文），所以直接扫三语词典里的 `knowledge.rg-*` 行；
/// 行数下限防止词典换格式后扫描静默变空。
#[test]
fn localized_copy_has_no_design_notes() {
  for (lang, dict) in [
    (
      "en",
      include_str!("../../../../../../data/i18n/en/knowledge.json"),
    ),
    (
      "es",
      include_str!("../../../../../../data/i18n/es/knowledge.json"),
    ),
  ] {
    let lines: Vec<&str> = dict
      .lines()
      .filter(|line| line.contains("\"knowledge.rg-"))
      .collect();
    assert!(
      lines.len() >= 80,
      "{lang} 只扫到 {} 条本页词条",
      lines.len()
    );
    for line in lines {
      let text = line.to_lowercase();
      for forbidden in [
        "static ·",
        "sig ·",
        "crates/",
        "verbatim",
        "as recorded",
        "source order",
        "unchanged",
        "derived",
        "as-is",
        "static data",
        "static page",
        "data contract",
        "layout states",
        "family reference",
        "tal cual",
        "literal",
        "orden original",
        "derivad",
        "datos estáticos",
        "página estática",
        "solo lectura",
        "contrato de datos",
      ] {
        assert!(
          !text.contains(forbidden),
          "{lang} 含设计期说明「{forbidden}」：{line}"
        );
      }
    }
  }
}

/// 页面自己用的每条新词条与复用词条都能解析。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.rg-kicker",
    "knowledge.rg-title-en",
    "knowledge.rg-count-formats",
    "knowledge.rg-count-preamble",
    "knowledge.rg-count-precedence",
    "knowledge.rg-count-hx",
    "knowledge.rg-count-ics",
    "knowledge.rg-count-tips",
    "knowledge.rg-scope-lead",
    "knowledge.rg-scope-link",
    "knowledge.rg-scope-tail",
    "knowledge.rg-groups-count",
    "knowledge.rg-sample-groups",
    "knowledge.rg-head-sample-note",
    "knowledge.rg-index-label",
    "knowledge.rg-index-nav",
    "knowledge.rg-index-formats",
    "knowledge.rg-index-nts",
    "knowledge.rg-index-preamble",
    "knowledge.rg-index-ics",
    "knowledge.rg-index-sections",
    "knowledge.rg-index-fields",
    "knowledge.rg-formats-title",
    "knowledge.rg-formats-meta",
    "knowledge.rg-format-nts-tag",
    "knowledge.rg-format-ics-tag",
    "knowledge.rg-format-structure",
    "knowledge.rg-format-nts-structure",
    "knowledge.rg-format-nts-use",
    "knowledge.rg-format-nts-link",
    "knowledge.rg-format-ics-structure",
    "knowledge.rg-format-ics-use",
    "knowledge.rg-format-ics-link",
    "knowledge.rg-axis-tag",
    "knowledge.rg-axis-aria",
    "knowledge.rg-nts-title",
    "knowledge.rg-nts-bar",
    "knowledge.rg-sample-tag",
    "knowledge.rg-zone-preamble",
    "knowledge.rg-sheet-aria",
    "knowledge.rg-slot-unused",
    "knowledge.rg-preamble-sheet-note",
    "knowledge.rg-address-note",
    "knowledge.rg-bt-note",
    "knowledge.rg-group-word",
    "knowledge.rg-group-num",
    "knowledge.rg-text-note",
    "knowledge.rg-check-kicker",
    "knowledge.rg-check-eq",
    "knowledge.rg-check-eq-words",
    "knowledge.rg-check-eq-punct",
    "knowledge.rg-check-eq-num",
    "knowledge.rg-rule-count-label",
    "knowledge.rg-rule-count-text",
    "knowledge.rg-rule-where-label",
    "knowledge.rg-rule-where-text",
    "knowledge.rg-rule-x-label",
    "knowledge.rg-rule-x-text",
    "knowledge.rg-nts-foot",
    "knowledge.rg-preamble-title",
    "knowledge.rg-preamble-meta-required",
    "knowledge.rg-preamble-meta-optional",
    "knowledge.rg-legend-aria",
    "knowledge.rg-legend-required",
    "knowledge.rg-legend-auto",
    "knowledge.rg-legend-optional",
    "knowledge.rg-badge-auto",
    "knowledge.rg-preamble-foot",
    "knowledge.rg-precedence-title",
    "knowledge.rg-precedence-meta-note",
    "knowledge.rg-prio-emergency-note",
    "knowledge.rg-prio-rank-p",
    "knowledge.rg-prio-rank-w",
    "knowledge.rg-prio-rank-r",
    "knowledge.rg-hx-title",
    "knowledge.rg-hx-meta",
    "knowledge.rg-ics-title",
    "knowledge.rg-ics-meta",
    "knowledge.rg-ics-sheet-kicker",
    "knowledge.rg-ics-sheet-title",
    "knowledge.rg-ics-sheet-count",
    "knowledge.rg-ics-grid-aria",
    "knowledge.rg-ics-exit-link",
    "knowledge.rg-ics-exit-note",
    "knowledge.radiogram",
    "knowledge.radiogram-subtitle",
    "knowledge.amt-fact-use",
    "common.required",
    "common.optional",
    "shell.settings-live-bg-auto",
    "morse.stat-punctuation",
    "knowledge.rst-jump-aria",
    "tools.radiogram-address",
    "tools.radiogram-body",
    "tools.radiogram-signature",
    "tools.radiogram-precedence",
    "tools.radiogram-hx",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下的计数与派生读数与 core 源表一致。
#[test]
fn derived_texts_follow_the_core_tables() {
  assert_eq!(
    RADIOGRAM_CONCEPTS.len() + RADIOGRAM_FORMATS.len() + RADIOGRAM_TIPS.len(),
    12
  );
  assert_eq!(
    RADIOGRAM_CONCEPTS.len()
      + NTS_PREAMBLE_FIELDS.len()
      + PRECEDENCE_TABLE.len()
      + HX_TABLE.len()
      + ICS213_FIELDS.len()
      + RADIOGRAM_TIPS.len(),
    37
  );
  assert_eq!(format_count_text(), "2 种格式");
  assert_eq!(preamble_count_text(), "8 个报头字段");
  assert_eq!(precedence_count_text(), "4 档优先级");
  assert_eq!(hx_count_text(), "7 条 HX");
  assert_eq!(ics_count_text(), "8 个 ICS-213 字段");
  assert_eq!(tip_count_text(), "4 条操作口径");
  assert_eq!(formats_meta_text(), "2 种 · 一套网络转发，一套现场书面");
  assert_eq!(index_sections_text(), "4 区段");
  assert_eq!(index_fields_text(), "8 个字段");
  assert_eq!(sample_groups_text(), "样例 7 组");
  assert_eq!(nts_meta_text(), "4 区段 · 样例 7 组");
  assert_eq!(
    preamble_meta_text(),
    "8 个字段 · 6 必填（含 1 自动） · 2 可选"
  );
  assert_eq!(legend_required_text(), "必填 5");
  assert_eq!(legend_auto_text(), "自动 1");
  assert_eq!(legend_optional_text(), "可选 2");
  assert_eq!(precedence_meta_text(), "4 档优先级 · 紧急必须写全称");
  assert_eq!(hx_meta_text(), "7 条 · 可选 · 写在优先级与台站之间");
  assert_eq!(ics_meta_text(), "8 个字段 · 事件名称可选");
  assert_eq!(ics_sheet_count_text(), "8 FIELDS");
  assert_eq!(ics_grid_aria_text(), "ICS-213 的 8 个字段");
  assert_eq!(sample_header_text(), "12 R W1AW 7 NEWINGTON CT JAN 15");
  assert_eq!(head_sample_note_text(), "样例报头 · 正文 7 组");
  assert_eq!(groups_count_text(), "正文 7 组");
  assert_eq!(
    sheet_aria_text(),
    "NTS Radiogram 样例：报头 12 R W1AW 7 NEWINGTON CT JAN 15，正文 7 组"
  );
  assert_eq!(sample_check_text(), "7");
  assert_eq!(check_eq_text(), "5 词 + 1 X + 1 数字组");
  assert_eq!(sample_check_text(), sample_radiogram().check().to_string());
  assert_eq!(SAMPLE_TEXT_GROUPS.len(), sample_radiogram().check());
  let counts = sample_group_counts();
  assert_eq!(counts.words + counts.punctuation + counts.digits, 7);
  assert_eq!(
    sample_radiogram().body,
    SAMPLE_TEXT_GROUPS
      .iter()
      .map(|group| group.token)
      .collect::<Vec<_>>()
      .join(" ")
  );
  // 四档优先级：E 写全称，其余为档位顺序。
  assert_eq!(precedence_note_key(0), "knowledge.rg-prio-emergency-note");
  assert_eq!(precedence_note_key(1), "knowledge.rg-prio-rank-p");
  assert_eq!(precedence_note_key(2), "knowledge.rg-prio-rank-w");
  assert_eq!(precedence_note_key(3), "knowledge.rg-prio-rank-r");
  // 字段三态与源表一致：5 必填 + 1 自动 + 2 可选。
  assert_eq!(field_status_kind(0), "req");
  assert_eq!(field_status_kind(2), "opt");
  assert_eq!(field_status_kind(4), "auto");
  assert_eq!(field_badge_key(0), "common.required");
  assert_eq!(field_badge_key(4), "knowledge.rg-badge-auto");
  assert_eq!(field_badge_key(2), "common.optional");
  assert_eq!(slot_state_key(0), "common.required");
  assert_eq!(slot_state_key(4), "shell.settings-live-bg-auto");
  assert_eq!(slot_state_key(6), "knowledge.rg-slot-unused");
  assert_eq!(slot_state_tone(4), "blue");
  assert_eq!(slot_state_tone(0), "accent");
  // 两种格式卡的跳转目标：NTS → 02，ICS-213 → 06。
  assert_eq!(format_copy("accent").target, super::NTS_ID);
  assert_eq!(format_copy("blue").target, super::ICS_ID);
  // 组类型：词 / 标点 / 数字组。
  assert_eq!(group_kind_key(0).0, "word");
  assert_eq!(group_kind_key(5).0, "punct");
  assert_eq!(group_kind_key(6).0, "num");
  // 中文界面里组类型标签与源类型对应。
  assert_eq!(t(group_kind_key(0).1), "词");
  assert_eq!(t(group_kind_key(5).1), "标点");
  assert_eq!(t(group_kind_key(6).1), "数字组");
}
