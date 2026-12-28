//! 这里只核对词条与显示结果；派生、分组与摘词由 core 的测试覆盖。

use ham_web_core::power::{
  BATTERIES, BATTERY_GROUPS, BATTERY_META, POWER_BUS_NODES, POWER_BUS_RULES, POWER_KIT,
  POWER_SAFETY, POWER_STORAGE, POWER_TIPS, power_segment_count,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、面板口径、读数小注、母线屏与电压尺语义名）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.pw-kicker"),
    t("knowledge.pw-title-en"),
    t("knowledge.pw-intro"),
    t("knowledge.pw-readpath-batteries"),
    t("knowledge.pw-readpath-bus"),
    t("knowledge.pw-readpath-safety"),
    t("knowledge.pw-readpath-kit"),
    t("knowledge.pw-busboard-kicker"),
    t("knowledge.pw-busboard-design"),
    t("knowledge.pw-busboard-aria"),
    t("knowledge.pw-bb-note"),
    t("knowledge.pw-side-note"),
    t("knowledge.pw-readout-batteries"),
    t("knowledge.pw-readout-bus"),
    t("knowledge.pw-readout-kit"),
    t("knowledge.pw-readout-batteries-sub"),
    t("knowledge.pw-readout-tips-sub"),
    t("knowledge.pw-readout-bus-sub"),
    t("knowledge.pw-readout-kit-sub"),
    t("knowledge.pw-rack-title"),
    t("knowledge.pw-rack-meta"),
    t("knowledge.pw-group-readhead"),
    t("knowledge.pw-cell-origin"),
    t("knowledge.pw-gauge-aria"),
    t("knowledge.pw-bus-title"),
    t("knowledge.pw-bus-meta"),
    t("knowledge.pw-rule-current-title"),
    t("knowledge.pw-rule-current-sub"),
    t("knowledge.pw-safety-title"),
    t("knowledge.pw-safety-short-title"),
    t("knowledge.pw-safety-charger-title"),
    t("knowledge.pw-kit-title"),
    t("knowledge.pw-kit-meta"),
    t("knowledge.pw-kit-main-title"),
    t("knowledge.pw-kit-main-flag"),
    t("knowledge.pw-kit-main-note"),
    t("knowledge.pw-store-title"),
    t("knowledge.pw-store-flag"),
    t("knowledge.el-origin-label"),
    battery_count_text(),
    tip_count_text(),
    segment_count_text(),
    rack_meta_text(),
    group_count_text(2),
    readout_batteries_sub(),
    readout_tips_sub(),
    readout_bus_sub(),
    readout_kit_sub(),
    bus_meta_text(),
    safety_meta_text(),
    kit_meta_text(),
    gauge_aria_text(0),
    gauge_aria_text(4),
    cell_value_text(0),
    cell_value_text(1),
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
      "TOPIC_TOPS",
      "RELATED",
      "呈现派生",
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
    "knowledge.pw-kicker",
    "knowledge.pw-title-en",
    "knowledge.pw-count-batteries",
    "knowledge.pw-intro",
    "knowledge.pw-readpath-batteries",
    "knowledge.pw-readpath-bus",
    "knowledge.pw-readpath-safety",
    "knowledge.pw-readpath-kit",
    "knowledge.pw-busboard-kicker",
    "knowledge.pw-busboard-design",
    "knowledge.pw-bus-digits",
    "knowledge.pw-bus-reading",
    "knowledge.pw-busboard-aria",
    "knowledge.pw-node-source",
    "knowledge.pw-node-line",
    "knowledge.pw-bb-label-line",
    "knowledge.pw-bb-note",
    "knowledge.pw-side-note",
    "knowledge.pw-readout-batteries",
    "knowledge.pw-readout-bus",
    "knowledge.pw-readout-kit",
    "knowledge.pw-readout-batteries-sub",
    "knowledge.pw-readout-tips-sub",
    "knowledge.pw-readout-bus-sub",
    "knowledge.pw-readout-kit-sub",
    "knowledge.pw-rack-title",
    "knowledge.pw-rack-meta",
    "knowledge.pw-group-pack",
    "knowledge.pw-group-cell",
    "knowledge.pw-group-pack-hint",
    "knowledge.pw-group-cell-hint",
    "knowledge.pw-group-readhead",
    "knowledge.pw-cell-pack-tag",
    "knowledge.pw-cell-single",
    "knowledge.pw-cell-origin",
    "knowledge.pw-cell-grid-unit",
    "knowledge.pw-gauge-aria",
    "knowledge.pw-gauge-max",
    "knowledge.pw-bus-title",
    "knowledge.pw-bus-meta",
    "knowledge.pw-node-line-value",
    "knowledge.pw-node-source-note",
    "knowledge.pw-node-line-note",
    "knowledge.pw-node-radio-note",
    "knowledge.pw-rule-voltage-title",
    "knowledge.pw-rule-voltage-sub",
    "knowledge.pw-rule-current-label",
    "knowledge.pw-rule-current-title",
    "knowledge.pw-rule-current-sub",
    "knowledge.pw-safety-title",
    "knowledge.pw-safety-verdict-do-not",
    "knowledge.pw-safety-verdict-check",
    "knowledge.pw-safety-short-title",
    "knowledge.pw-safety-charger-title",
    "knowledge.pw-kit-title",
    "knowledge.pw-kit-meta",
    "knowledge.pw-kit-main-title",
    "knowledge.pw-kit-main-flag",
    "knowledge.pw-kit-main-note",
    "knowledge.pw-kit-battery",
    "knowledge.pw-kit-solar",
    "knowledge.pw-kit-controller",
    "knowledge.pw-kit-fuse",
    "knowledge.pw-store-title",
    "knowledge.pw-store-flag",
    "knowledge.pw-store-charge",
    "knowledge.pw-store-topup",
    "knowledge.pw-store-deep",
    "shell.power-batteries",
    "tools.battery-types-dc-power",
    "tools.voltage",
    "knowledge.wspr-segment-count",
    "knowledge.lc-tip-count",
    "knowledge.bn-readout-tips",
    "knowledge.dvn-hop-radio",
    "knowledge.dm-kind-count",
    "knowledge.el-origin-label",
    "exam.formula-item-count",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：词条取值与 core 摘词逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for group in BATTERY_GROUPS {
    assert_eq!(t(group_name_key(group.key)), group.name);
    assert_eq!(t(group_hint_key(group.key)), group.hint);
    assert!(!group.en.is_empty() && !group.tone.is_empty());
  }
  for (index, meta) in BATTERY_META.iter().enumerate() {
    let (_, voltage, _) = BATTERIES[index];
    assert_eq!(t(cell_unit_key(meta.cell_label)), meta.cell_label);
    assert!(voltage.starts_with(meta.cell_label));
    assert!(!cell_group_tag_key(meta.group).is_empty());
  }
  for node in POWER_BUS_NODES {
    assert_eq!(t(node_name_key(node.key)), node.name);
    assert_eq!(t(node_value_key(node.key)), node.value);
    assert_eq!(t(node_note_key(node.key)), node.note);
    assert!(
      node.key == "line" || t(node_name_key(node.key)) == t(busboard_label_key(node.key)),
      "母线屏标签沿用节点名：{}",
      node.key
    );
  }
  // 中线的母线屏标签与节点名不同（`线材 · 接头` vs `线材与接头`），仍在词条里。
  assert_ne!(t(busboard_label_key("line")), t(node_name_key("line")));
  for rule in POWER_BUS_RULES {
    assert_eq!(t(rule_label_key(rule.key)), rule.label);
    assert_eq!(t(rule_title_key(rule.key)), rule.title);
    assert_eq!(t(rule_sub_key(rule.key)), rule.sub);
    assert!(!POWER_TIPS[rule.tip].is_empty());
  }
  for safety in POWER_SAFETY {
    assert_eq!(t(safety_verdict_key(safety.key)), safety.verdict);
    assert_eq!(t(safety_title_key(safety.key)), safety.title);
  }
  for item in POWER_KIT {
    assert_eq!(t(kit_term_key(item.key)), item.name);
  }
  for item in POWER_STORAGE {
    assert_eq!(t(storage_term_key(item.key)), item.name);
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(battery_count_text(), format!("{} 电池", BATTERIES.len()));
  assert_eq!(tip_count_text(), format!("{} 要点", POWER_TIPS.len()));
  assert_eq!(segment_count_text(), "21 段文字");
  assert_eq!(
    rack_meta_text(),
    format!("{} 种 · {} 组", BATTERIES.len(), BATTERY_GROUPS.len())
  );
  assert_eq!(group_count_text(2), "2 种");
  assert_eq!(group_count_text(3), "3 种");
  assert_eq!(readout_batteries_sub(), "2 成组 · 3 单节");
  assert_eq!(readout_tips_sub(), "电压 · 线材 · 安全 · 应急");
  assert_eq!(readout_bus_sub(), "对应 12V 铅酸浮充");
  assert_eq!(readout_kit_sub(), "电瓶 · 太阳能板 · 控制器 · 熔断");
  assert_eq!(bus_meta_text(), "三节点单线图 · 2 条口径");
  assert_eq!(safety_meta_text(), format!("{} 条", POWER_SAFETY.len()));
  assert_eq!(
    kit_meta_text(),
    format!(
      "{} 件套 · {} 条存放要求",
      POWER_KIT.len(),
      POWER_STORAGE.len()
    )
  );
  assert_eq!(power_segment_count(), 21);
  let intro = intro_text();
  assert!(intro.contains(&format!("（{}）", BATTERIES.len())));
  assert!(intro.contains(&format!("（{}）", POWER_SAFETY.len())));
  assert!(intro.contains(&format!("（{}）", POWER_KIT.len())));
  assert!(intro.contains(&format!("（{}）", POWER_STORAGE.len())));
}

/// 电池大字、电压尺百分比与语义名都由 core 元数据派生。
#[test]
fn battery_cards_and_gauges_derive_from_the_core_meta() {
  let expected_values = ["2V", "3.2V", "3.7V", "1.2V", "1.2V"];
  let expected_pct = ["50%", "80%", "92.5%", "30%", "30%"];
  for (index, meta) in BATTERY_META.iter().enumerate() {
    assert_eq!(cell_value_text(index), expected_values[index]);
    assert_eq!(gauge_pct(index), expected_pct[index]);
    let (_, voltage, _) = BATTERIES[index];
    assert_eq!(
      gauge_aria_text(index),
      format!("{voltage}，标在 0 到 4V 电压尺上")
    );
    assert!(!meta.group.is_empty());
  }
  assert_eq!(cell_value_text(99), "");
  assert_eq!(gauge_pct(99), "0%");
  assert_eq!(gauge_aria_text(99), "");
  assert_eq!(t("knowledge.pw-gauge-max"), "4V");
}
