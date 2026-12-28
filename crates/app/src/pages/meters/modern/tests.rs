//! 这里只核对词条与显示结果；派生、分组与拆分由 core 的测试覆盖。

use ham_web_core::meters::{
  METER_FAMILIES, METER_META, METERS, meter_quantities, meter_segment_count, meter_short_name,
  meter_targets,
};

use super::face::{FACE_VIEW_HEIGHT, FACE_VIEW_WIDTH, face_markup};
use super::labels::*;
use super::rack_slot::glyph_markup;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.mtr-kicker"),
    t("knowledge.mtr-title-en"),
    t("knowledge.mtr-intro"),
    t("knowledge.mtr-scope"),
    t("knowledge.mtr-readpath-family"),
    t("knowledge.mtr-readpath-find"),
    t("knowledge.mtr-readpath-select"),
    t("knowledge.mtr-rack-title"),
    t("knowledge.mtr-rack-aria"),
    t("knowledge.mtr-rack-note"),
    t("knowledge.mtr-family-electric"),
    t("knowledge.mtr-family-power"),
    t("knowledge.mtr-family-wave"),
    t("knowledge.mtr-bench-title"),
    t("knowledge.mtr-bench-intro"),
    t("knowledge.mtr-legend-aria"),
    t("knowledge.mtr-legend-face"),
    t("knowledge.mtr-face-aria"),
    t("knowledge.mtr-select-title"),
    t("knowledge.mtr-select-intro"),
    t("knowledge.mtr-readout-families-label"),
    unit_count_text(),
    quantity_count_text(),
    family_count_text(),
    segment_count_text(),
    bay_count_text(2),
    column_count_text(5),
    rack_meta_text(),
    bench_meta_text(),
    select_meta_text(),
    readout_units_sub(),
    readout_quantities_sub(),
    readout_families_sub(),
    readout_strings_sub(),
    family_hint_text("electric"),
    family_hint_text("power"),
    family_hint_text("wave"),
    face_aria_text(0),
    t("knowledge.anz-scope-label"),
    t("knowledge.pol-readpath-label"),
    t("knowledge.fl-readpath-aria"),
    t("knowledge.fl-readout-aria"),
    t("knowledge.an-family-count"),
    t("knowledge.wspr-segment-count"),
    t("knowledge.el-origin-label"),
    t("learning.exam-schedule-count-checks"),
    t("common.common-meters"),
    t("common.what-to-measure"),
    t("common.uses"),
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
      "METERS",
      "METER_META",
      "METER_FAMILIES",
      "TOPIC_TOPS",
      "RELATED",
      "ProvenanceNote",
      "呈现派生",
      "独立路由",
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
    "knowledge.mtr-kicker",
    "knowledge.mtr-title-en",
    "knowledge.mtr-count-units",
    "knowledge.mtr-count-quantities",
    "knowledge.mtr-intro",
    "knowledge.mtr-readpath-family",
    "knowledge.mtr-readpath-find",
    "knowledge.mtr-readpath-select",
    "knowledge.mtr-scope",
    "knowledge.mtr-rack-title",
    "knowledge.mtr-rack-meta",
    "knowledge.mtr-rack-aria",
    "knowledge.mtr-rack-note",
    "knowledge.mtr-family-electric",
    "knowledge.mtr-family-power",
    "knowledge.mtr-family-wave",
    "knowledge.mtr-bench-title",
    "knowledge.mtr-bench-meta",
    "knowledge.mtr-bench-intro",
    "knowledge.mtr-legend-aria",
    "knowledge.mtr-legend-face",
    "knowledge.mtr-face-aria",
    "knowledge.mtr-select-title",
    "knowledge.mtr-select-meta",
    "knowledge.mtr-select-intro",
    "knowledge.mtr-readout-families-label",
    "knowledge.mtr-readout-units-sub",
    "knowledge.mtr-readout-quantities-sub",
    "knowledge.mtr-readout-families-sub",
    "knowledge.vna-duts-meta",
    "knowledge.anz-scope-label",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
    "knowledge.an-family-count",
    "knowledge.wspr-segment-count",
    "knowledge.el-origin-label",
    "learning.exam-schedule-count-checks",
    "shell.test-instruments",
    "tools.multimeters-swr-meters-power",
    "common.common-meters",
    "common.what-to-measure",
    "common.uses",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：族名、短名、拆分标签与表面无障碍名都与 core 数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for family in METER_FAMILIES {
    assert_eq!(t(family_name_key(family.key)), family.name);
    assert!(!family.en.is_empty());
  }
  for (unit, (name, _, usage)) in METERS.iter().enumerate() {
    assert_eq!(short_label(unit), meter_short_name(name));
    assert_eq!(target_labels(unit), meter_targets(unit));
    assert_eq!(
      face_aria_text(unit),
      format!("{name}表面示意：只画控件布局，不标量程与读数。")
    );
    assert!(!usage.is_empty());
  }
  for quantity in meter_quantities() {
    assert_eq!(
      quantity_label(quantity.unit, quantity.target),
      quantity.text,
      "拆分标签应与原文词一致"
    );
  }
}

/// 计数、口径与读数小注都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(unit_count_text(), format!("{} 台仪表", METERS.len()));
  assert_eq!(quantity_count_text(), "17 项测量对象");
  assert_eq!(family_count_text(), "3 族");
  assert_eq!(segment_count_text(), "27 段文字");
  assert_eq!(meter_segment_count(), 27);
  assert_eq!(bay_count_text(2), "2 台仪表");
  assert_eq!(column_count_text(5), "5 项");
  assert_eq!(
    rack_meta_text(),
    format!("{} 台 · {} 族", METERS.len(), METER_FAMILIES.len())
  );
  assert_eq!(bench_meta_text(), "9 台 · 3 族 · 2 / 4 / 3");
  assert_eq!(select_meta_text(), "17 项 · 量 → 表");
  assert_eq!(
    readout_units_sub(),
    "3 族 · 电与场 / 功率与匹配 / 波形与频谱"
  );
  assert_eq!(readout_quantities_sub(), "9 行「测量对象」按 / 拆分");
  assert_eq!(readout_families_sub(), "2 + 4 + 3 台仪表");
  assert_eq!(readout_strings_sub(), "9 行 × 3 字段");
  assert_eq!(
    family_hint_text("electric"),
    "电压 / 电流 / 电阻 / 通断 / 电场强度"
  );
  assert_eq!(
    family_hint_text("power"),
    "驻波比 / 正向与反向功率 / 发射功率 / 阻抗 / 驻波 / 谐振频率 / 吸收功率"
  );
  assert_eq!(family_hint_text("wave"), "频率 / 波形 / 幅度 / 周期 / 频谱");
  assert_eq!(quantity_label(0, 0), "电压");
  assert_eq!(quantity_label(4, 0), "电场强度");
  assert_eq!(quantity_label(8, 0), "频谱");
}

/// 九种形态键都有表面标记与小字形；未知键不 panic，只是没有图形。
#[test]
fn every_core_kind_has_face_and_glyph_markup() {
  assert_eq!(FACE_VIEW_WIDTH, 160.0);
  assert_eq!(FACE_VIEW_HEIGHT, 96.0);
  for meta in METER_META {
    assert!(
      face_markup(meta.kind).contains("md-mtr-face-body"),
      "缺少表面主体：{}",
      meta.kind
    );
    let glyph = glyph_markup(meta.kind);
    assert!(
      glyph.starts_with('<') && glyph.ends_with('>'),
      "缺少仪表台字形：{}",
      meta.kind
    );
  }
  assert_eq!(face_markup("missing"), "");
  assert_eq!(glyph_markup("missing"), "");
}
