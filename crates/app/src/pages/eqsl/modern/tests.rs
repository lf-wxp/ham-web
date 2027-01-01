//! 这里只核对词条与显示结果；元数据长度、标记与计数由 core 的测试覆盖。

use ham_web_core::eqsl::{
  EQSL_SERVICE_META, EQSL_SERVICES, LOTW_FIELD_META, LOTW_STEP_META, eqsl_note_count,
  eqsl_note_total, eqsl_service_count, lotw_field_count, lotw_note_count, lotw_step_count,
};

use super::labels::*;
use crate::i18n::{t, tf_parts};

/// 页面用到的三语词条都能解析。
const PAGE_KEYS: &[&str] = &[
  "shell.eqsl",
  "knowledge.eqsl-kicker",
  "knowledge.eqsl-sub",
  "knowledge.eqsl-scope",
  "knowledge.eqsl-count-services",
  "knowledge.eqsl-count-steps",
  "knowledge.op-run-count-log",
  "knowledge.eqsl-count-notes",
  "knowledge.fl-readout-aria",
  "knowledge.eqsl-readout-services",
  "knowledge.eqsl-readout-steps",
  "knowledge.eqsl-readout-fields",
  "knowledge.eqsl-readout-notes",
  "knowledge.eqsl-readout-services-unit",
  "knowledge.eqsl-readout-steps-unit",
  "knowledge.eqsl-readout-fields-unit",
  "knowledge.eqsl-readout-notes-unit",
  "knowledge.eqsl-services-title",
  "knowledge.eqsl-services-meta",
  "knowledge.eqsl-services-foot",
  "knowledge.eqsl-tag-lotw",
  "knowledge.eqsl-tag-eqsl",
  "knowledge.eqsl-tag-qrz",
  "knowledge.eqsl-tag-clublog",
  "knowledge.eqsl-steps-title",
  "knowledge.eqsl-steps-meta",
  "knowledge.eqsl-steps-foot",
  "knowledge.eqsl-lane-cert",
  "knowledge.eqsl-lane-station",
  "knowledge.eqsl-lane-export",
  "knowledge.eqsl-lane-sign",
  "knowledge.eqsl-lane-upload",
  "knowledge.eqsl-lane-writeback",
  "knowledge.eqsl-chip-local",
  "knowledge.eqsl-chip-uploaded",
  "knowledge.eqsl-station-title",
  "knowledge.eqsl-station-meta",
  "knowledge.eqsl-station-order",
  "knowledge.eqsl-my-warn",
  "knowledge.eqsl-empty",
  "knowledge.eqsl-from-entity",
  "knowledge.eqsl-ledger-title",
  "knowledge.eqsl-ledger-meta",
  "knowledge.eqsl-ledger-a",
  "knowledge.eqsl-ledger-b",
  "knowledge.eqsl-ledger-foot",
  "log.station-callsign",
  "log.dxcc-entities",
  "contest.cq-zone",
  "log.tqsl-itu-zone",
  "log.grid",
  "log.station-info",
  "log.tqsl-from-prefix",
  "log.tqsl-copy",
  "learning.copied-to-clipboard",
];

/// 读者文案（范围说明、读图注与面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    service_count_text(),
    step_count_text(),
    field_count_text(),
    note_count_text(),
    services_meta_text(),
    steps_meta_text(),
    ledger_meta_text(),
    services_unit_text(),
    steps_unit_text(),
    fields_unit_text(),
    notes_unit_text(),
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

/// 中文界面下：服务角色、步骤归属与字段来源的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in EQSL_SERVICE_META {
    assert_eq!(service_tag_text(meta.tag), meta.tag);
  }
  for meta in LOTW_STEP_META {
    assert_eq!(step_lane_text(meta.lane), meta.lane);
  }
  for meta in LOTW_FIELD_META {
    assert_eq!(field_source_text(meta.source), meta.source);
  }
  // 未知值原样回落。
  assert_eq!(service_tag_text("未知角色"), "未知角色");
  assert_eq!(step_lane_text("UNKNOWN"), "UNKNOWN");
  assert_eq!(field_source_text("未知来源"), "未知来源");
  assert_eq!(field_label_text("unknown"), "unknown");
}

/// 映射表覆盖 core 的每一条角色 / 归属 / 来源与字段键，且字段名顺序与 core 对齐。
#[test]
fn every_core_label_is_registered() {
  for meta in EQSL_SERVICE_META {
    assert!(SERVICE_TAG_ENTRIES.iter().any(|&(v, _)| v == meta.tag));
  }
  for meta in LOTW_STEP_META {
    assert!(STEP_LANE_ENTRIES.iter().any(|&(v, _)| v == meta.lane));
  }
  for meta in LOTW_FIELD_META {
    assert!(FIELD_SOURCE_ENTRIES.iter().any(|&(v, _)| v == meta.source));
    assert!(FIELD_LABEL_ENTRIES.iter().any(|&(v, _)| v == meta.key));
  }
  let labels: Vec<&str> = FIELD_LABEL_ENTRIES.iter().map(|&(key, _)| key).collect();
  let core_keys: Vec<&str> = LOTW_FIELD_META.iter().map(|meta| meta.key).collect();
  assert_eq!(labels, core_keys, "字段名顺序必须照 TQSL 对话框");
  // 只有 LoTW 一家带洗底标记。
  assert_eq!(EQSL_SERVICE_META.iter().filter(|meta| meta.lead).count(), 1);
}

/// 页头标签、面板口径与读数小注都由源表长度派生。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(eqsl_service_count(), 4);
  assert_eq!(lotw_step_count(), 6);
  assert_eq!(lotw_field_count(), 5);
  assert_eq!(lotw_note_count(), 5);
  assert_eq!(eqsl_note_count(), 3);
  assert_eq!(eqsl_note_total(), 8);

  assert!(
    service_count_text().contains('4'),
    "{}",
    service_count_text()
  );
  assert!(step_count_text().contains('6'), "{}", step_count_text());
  assert!(field_count_text().contains('5'), "{}", field_count_text());
  assert!(note_count_text().contains('8'), "{}", note_count_text());
  assert!(
    services_meta_text().contains('4'),
    "{}",
    services_meta_text()
  );
  assert!(steps_meta_text().contains("06"), "{}", steps_meta_text());
  assert!(ledger_meta_text().contains('5'), "{}", ledger_meta_text());
  assert!(ledger_meta_text().contains('3'), "{}", ledger_meta_text());
  assert!(notes_unit_text().contains('5'), "{}", notes_unit_text());
  assert!(notes_unit_text().contains('3'), "{}", notes_unit_text());
  for &(name, _, _) in EQSL_SERVICES {
    assert!(
      services_unit_text().contains(name),
      "{}",
      services_unit_text()
    );
  }
}

/// 读者需要的读图 / 边界提示保留：范围边界、归属不是新流程、编号只表阅读顺序、不猜分区。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.eqsl-scope").contains("SCOPE"));
  assert!(t("knowledge.eqsl-scope").contains("不代签"));
  assert!(t("knowledge.eqsl-steps-foot").contains("不是另外的流程"));
  assert!(t("knowledge.eqsl-services-foot").contains("不排名"));
  assert!(t("knowledge.eqsl-ledger-foot").contains("阅读顺序"));
  assert!(t("knowledge.eqsl-empty").contains("不猜值"));
  assert!(t("knowledge.eqsl-station-meta").contains("不代填"));
  assert_eq!(
    tf_parts("knowledge.eqsl-my-warn").len(),
    2,
    "MY_* 提示只留一个占位符"
  );
}

/// 三块延迟面板的占位高度能解析成 rem（页面根传 `Deferred min_height`）。
#[test]
fn placeholders_parse_as_rem() {
  for placeholder in [
    super::page::STEPS_PLACEHOLDER,
    super::page::STATION_PLACEHOLDER,
    super::page::LEDGER_PLACEHOLDER,
  ] {
    let value: f64 = placeholder
      .trim_end_matches("rem")
      .parse()
      .unwrap_or_else(|_| panic!("占位不是 rem：{placeholder}"));
    assert!(value > 0.0);
  }
}

/// 复制文本与现代风 / 像素风共用的构造：五行顺序照 TQSL 对话框，实体带编号，两套皮肤只差网格标签词条。
#[test]
fn station_copy_text_keeps_the_tqsl_field_order() {
  let fields = ham_web_core::eqsl::LotwStationFields {
    callsign: "BG4XXX".to_owned(),
    gridsquare: "OM89EW".to_owned(),
    dxcc: Some(318),
    dxcc_name: Some("中国"),
    cq_zone: Some(24),
    itu_zone: Some(44),
  };
  assert_eq!(
    crate::pages::eqsl::station_copy_text(&fields, "log.grid"),
    "本台呼号: BG4XXX\nDXCC 实体: 中国 (318)\nCQ 分区: 24\nITU 分区: 44\n网格: OM89EW\n"
  );
  let pixel = crate::pages::eqsl::station_copy_text(&fields, "log.station-grid");
  assert!(pixel.contains("本台网格: OM89EW\n"), "{pixel}");
  assert_eq!(pixel.lines().count(), 5, "{pixel}");

  // 前缀查不出实体时实体行留空（与截断前一致，不猜编号）。
  let blank = ham_web_core::eqsl::LotwStationFields {
    callsign: "BG4XXX".to_owned(),
    gridsquare: String::new(),
    dxcc: None,
    dxcc_name: None,
    cq_zone: None,
    itu_zone: None,
  };
  let text = crate::pages::eqsl::station_copy_text(&blank, "log.grid");
  assert!(text.contains("DXCC 实体: \n"), "{text}");
  assert!(text.contains("网格: \n"), "{text}");
}
