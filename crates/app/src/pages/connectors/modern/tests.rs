//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use super::*;
use crate::i18n::t;

/// 读者文案（范围说明、脚注、读图注、面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    scope_text(),
    connectors_meta_text(),
    cables_meta_text(),
    work_meta_text(),
    faults_meta_text(),
    select_subcount_text(),
    install_subcount_text(),
    readout_connectors_sub(),
    readout_cables_sub(),
    readout_tips_sub(),
    coax50_hint_text(),
    related_sub_text(),
    t("knowledge.cn-connectors-foot"),
    t("knowledge.cn-cables-foot"),
    t("knowledge.cn-work-foot"),
    t("knowledge.cn-xs-note"),
    t("knowledge.cn-connectors-title"),
    t("knowledge.cn-cables-title"),
    t("knowledge.cn-work-title"),
    t("knowledge.cn-faults-title"),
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

/// 页面自己用的每条词条在三语里都能解析；表头与图例文本互不重复为空。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.cn-kicker",
    "knowledge.cn-title-en",
    "knowledge.cn-readpath-connectors",
    "knowledge.cn-readpath-cables",
    "knowledge.cn-readpath-work",
    "knowledge.cn-readpath-faults",
    "knowledge.cn-readout-connectors",
    "knowledge.cn-readout-cables",
    "knowledge.cn-readout-tips",
    "knowledge.fl-readout-related",
    "knowledge.cn-group-rf50",
    "knowledge.cn-group-rf50-en",
    "knowledge.cn-group-video75",
    "knowledge.cn-group-video75-en",
    "knowledge.cn-group-nonrf",
    "knowledge.cn-group-nonrf-en",
    "knowledge.cn-group-cable75",
    "knowledge.cn-hint-rf50",
    "knowledge.cn-hint-video75",
    "knowledge.cn-hint-nonrf",
    "knowledge.cn-hint-cable75",
    "knowledge.cn-hint-balanced",
    "knowledge.cn-colhead-model-spec",
    "knowledge.cn-colhead-model-structure",
    "knowledge.cn-colhead-limit",
    "knowledge.cn-colhead-limit-log",
    "knowledge.cn-colhead-od",
    "knowledge.cn-colhead-z-shield",
    "knowledge.cn-colhead-z-dielectric",
    "knowledge.cn-read-od",
    "knowledge.cn-advice-tag",
    "knowledge.cn-word-dielectric",
    "knowledge.cn-cable-rg6-shield",
    "knowledge.cn-cable-air-dielectric",
    "knowledge.cn-subhead-select",
    "knowledge.cn-subhead-install",
    "knowledge.cn-fault-read-moisture",
    "knowledge.cn-fault-read-shield",
    "knowledge.cn-fault-read-loose",
    "knowledge.cn-fault-read-mix",
    "knowledge.cn-order-flag",
    "knowledge.cn-order-title",
    "knowledge.cn-order-aria",
    "knowledge.cn-station-appearance",
    "knowledge.cn-station-appearance-sub",
    "knowledge.cn-station-multimeter-sub",
    "knowledge.cn-station-analyzer",
    "knowledge.cn-station-analyzer-sub",
    "knowledge.cn-station-locate",
    "knowledge.cn-station-locate-sub",
    "knowledge.cn-xs-title",
    "knowledge.cn-xs-flag",
    "knowledge.cn-xs-legend-aria",
    "knowledge.cn-xs-legend-core",
    "knowledge.cn-xs-legend-shield",
    "knowledge.cn-xs-legend-jacket",
    "knowledge.cn-xs-legend-face",
    "knowledge.cn-steps-mini-aria",
    "knowledge.cn-steps-mini-label",
    "knowledge.cn-connectors-title",
    "knowledge.cn-cables-title",
    "knowledge.cn-work-title",
    "knowledge.cn-faults-title",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 面板标题、分组名与列头都在同一套标签口径里，没有把设计板类名漏进文案。
#[test]
fn panel_titles_carry_their_number_prefix() {
  assert!(t("knowledge.cn-connectors-title").starts_with("01 "));
  assert!(t("knowledge.cn-cables-title").starts_with("02 "));
  assert!(t("knowledge.cn-work-title").starts_with("03 "));
  assert!(t("knowledge.cn-faults-title").starts_with("04 "));
}

#[test]
fn counts_derive_from_the_core_tables() {
  assert_eq!(CONNECTORS.len(), 9);
  assert_eq!(CABLES.len(), 7);
  assert_eq!(cn_tip_count(), 16);
  assert_eq!(cn_segment_count(), 64);
  assert_eq!(connector_count_text(), "9 接头");
  assert_eq!(cable_count_text(), "7 电缆");
  assert_eq!(tip_count_text(), "16 条工艺");
  assert_eq!(segment_count_text(), "64 段文字");
  assert_eq!(connectors_meta_text(), "9 种 · 3 组");
  assert_eq!(cables_meta_text(), "7 种 · 3 组");
  assert_eq!(work_meta_text(), "6 条选型 + 5 步安装");
  assert_eq!(faults_meta_text(), "4 故障 + 1 排查顺序");
  assert_eq!(select_subcount_text(), "6 条 · 先定频率、位置与阻抗");
  assert_eq!(install_subcount_text(), "5 步 · 从焊接到复测");
  assert_eq!(readout_connectors_sub(), "7 × 50Ω · 1 × 75Ω · 1 非射频");
  assert_eq!(readout_cables_sub(), "5 × 50Ω · 1 × 75Ω · 1 平衡");
  assert_eq!(readout_tips_sub(), "6 选型 · 5 安装 · 5 故障与排查");
  assert_eq!(coax50_hint_text(), "5 条标出外径");
  assert_eq!(related_count(), 3);
  assert_eq!(related_sub_text(), "匹配与馈线 · 天线架设 · 测量仪表");
  assert_eq!(cable_position_no(0), "01");
  assert_eq!(cable_position_no(6), "07");
}

#[test]
fn scope_uses_core_counts() {
  let scope = scope_text();
  assert!(scope.starts_with("只做速查：先按阻抗与频率上限选 9 种接头"));
  assert!(scope.contains("7 种电缆"));
  assert!(scope.contains("6 条选型、5 步安装与 5 条故障排查"));
  assert!(scope.contains("/feedline"));
  assert!(scope.contains("/tools#feedline-loss"));
  assert!(!scope.contains("{}"));
}

#[test]
fn group_meta_follows_the_group_order() {
  assert_eq!(
    CONN_GROUP_META.map(|meta| meta.tone),
    ["blue", "gold", "red"]
  );
  assert_eq!(
    CABLE_GROUP_META.map(|meta| meta.tone),
    ["blue", "gold", "green"]
  );
  assert_eq!(
    READPATH.map(|(no, _, tone)| (no, tone)),
    [
      ("01", "blue"),
      ("02", "gold"),
      ("03", "green"),
      ("04", "red")
    ]
  );
  assert_eq!(conn_group_meta(ConnectorGroup::NonRf).tone, "red");
  assert_eq!(cable_group_meta(CableGroup::Balanced).tone, "green");
}
