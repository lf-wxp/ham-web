//! 这里只核对词条与显示结果；派生、常量与几何由 core 的测试覆盖。

use ham_web_core::meters::{
  MEASUREMENT_LAB_DEMOS, SOLT_STEP_META, SOLT_STEPS, SWR_PITFALL_META, SWR_PITFALLS,
  measurement_lab_segment_count,
};

use super::labels::*;
use super::mask_chart::{CHART_VIEW_HEIGHT, CHART_VIEW_WIDTH, mask_chart_markup};
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.mlab-kicker"),
    t("knowledge.mlab-title-en"),
    t("knowledge.mlab-intro"),
    t("knowledge.mlab-scope"),
    t("knowledge.mlab-readpath-loss"),
    t("knowledge.mlab-readpath-cal"),
    t("knowledge.mlab-readpath-traps"),
    t("knowledge.mlab-bench-title"),
    t("knowledge.mlab-bench-legend-aria"),
    t("knowledge.mlab-bench-fwd"),
    t("knowledge.mlab-bench-ref"),
    t("knowledge.mlab-bench-meter"),
    t("knowledge.mlab-bench-meter-sub"),
    t("knowledge.mlab-bench-antenna"),
    t("knowledge.mlab-bench-antenna-sub"),
    t("knowledge.mlab-bench-note"),
    t("knowledge.mlab-bench-aria"),
    t("knowledge.mlab-readout-demos"),
    t("knowledge.mlab-readout-standards"),
    t("knowledge.mlab-readout-pitfalls"),
    t("knowledge.mlab-readout-strings"),
    t("knowledge.mlab-readout-demos-sub"),
    t("knowledge.mlab-readout-pitfalls-sub"),
    t("knowledge.mlab-readout-strings-sub"),
    t("knowledge.mlab-mask-title"),
    t("knowledge.mlab-mask-meta"),
    t("knowledge.mlab-loss-en"),
    t("knowledge.mlab-default-tag"),
    t("knowledge.mlab-slider-hint"),
    t("knowledge.mlab-readline"),
    t("knowledge.mlab-notches-aria"),
    t("knowledge.mlab-notch-note"),
    t("knowledge.mlab-screen-title"),
    t("knowledge.mlab-chart-aria"),
    t("knowledge.mlab-legend-aria"),
    t("knowledge.mlab-legend-lossless"),
    t("knowledge.mlab-legend-loss"),
    t("knowledge.mlab-chart-note"),
    t("knowledge.mlab-floor-head"),
    t("knowledge.mlab-floor-aria"),
    t("knowledge.mlab-floor-flag"),
    t("knowledge.mlab-solt-title"),
    t("knowledge.mlab-solt-meta"),
    t("knowledge.mlab-solt-rail-aria"),
    t("knowledge.mlab-step-key-short"),
    t("knowledge.mlab-step-key-open"),
    t("knowledge.mlab-step-key-load"),
    t("knowledge.mlab-step-key-thru"),
    t("knowledge.mlab-solt-loop"),
    t("knowledge.mlab-guide-title"),
    t("knowledge.mlab-guide-intro"),
    t("knowledge.mlab-guide-no"),
    t("knowledge.mlab-guide-symptom"),
    t("knowledge.mlab-guide-why"),
    t("knowledge.mlab-traps-aria"),
    t("knowledge.mlab-tag-directivity"),
    t("knowledge.mlab-tag-field"),
    t("measurement.lab-title"),
    t("measurement.lab-subtitle"),
    t("measurement.swr-demo-hint"),
    t("measurement.directivity-note"),
    t("measurement.solt-hint"),
    t("measurement.solt-next"),
    demo_count_text(),
    standard_count_text(),
    pitfall_count_text(),
    segment_count_text(),
    mask_meta_text(),
    slider_hint_text(),
    notch_note_text(),
    bench_note_text(),
    bench_aria_text(),
    chart_aria_text(0.5),
    chart_note_text(),
    floor_aria_text(),
    floor_flag_text(),
    readout_demos_sub(),
    readout_standards_sub(),
    readout_pitfalls_sub(),
    readout_strings_sub(),
    solt_meta_text(0),
    solt_loop_text(),
    trap_meta_text(),
    traps_aria_text(),
  ];
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge.") && !text.contains("measurement."),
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
      "ProvenanceNote",
      "呈现派生",
      "swr_at_antenna",
      "topic_quiz",
      "core::search",
      "未登记",
      "不落盘",
      "NO STORAGE",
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
    "knowledge.mlab-kicker",
    "knowledge.mlab-title-en",
    "knowledge.mlab-count-demos",
    "knowledge.mlab-count-standards",
    "knowledge.mlab-count-pitfalls",
    "knowledge.mlab-intro",
    "knowledge.mlab-readpath-loss",
    "knowledge.mlab-readpath-cal",
    "knowledge.mlab-readpath-traps",
    "knowledge.mlab-scope",
    "knowledge.mlab-bench-title",
    "knowledge.mlab-bench-legend-aria",
    "knowledge.mlab-bench-fwd",
    "knowledge.mlab-bench-ref",
    "knowledge.mlab-bench-meter",
    "knowledge.mlab-bench-meter-sub",
    "knowledge.mlab-bench-antenna",
    "knowledge.mlab-bench-antenna-sub",
    "knowledge.mlab-bench-note",
    "knowledge.mlab-bench-aria",
    "knowledge.mlab-readout-demos",
    "knowledge.mlab-readout-standards",
    "knowledge.mlab-readout-pitfalls",
    "knowledge.mlab-readout-strings",
    "knowledge.mlab-unit-demos",
    "knowledge.mlab-readout-demos-sub",
    "knowledge.mlab-readout-pitfalls-sub",
    "knowledge.mlab-readout-strings-sub",
    "knowledge.mlab-mask-title",
    "knowledge.mlab-mask-meta",
    "knowledge.mlab-loss-en",
    "knowledge.mlab-default-tag",
    "knowledge.mlab-slider-hint",
    "knowledge.mlab-readline",
    "knowledge.mlab-notches-aria",
    "knowledge.mlab-notch-note",
    "knowledge.mlab-screen-title",
    "knowledge.mlab-chart-aria",
    "knowledge.mlab-legend-aria",
    "knowledge.mlab-legend-lossless",
    "knowledge.mlab-legend-loss",
    "knowledge.mlab-chart-note",
    "knowledge.mlab-floor-head",
    "knowledge.mlab-floor-aria",
    "knowledge.mlab-floor-flag",
    "knowledge.mlab-solt-title",
    "knowledge.mlab-solt-meta",
    "knowledge.mlab-solt-rail-aria",
    "knowledge.mlab-step-key-short",
    "knowledge.mlab-step-key-open",
    "knowledge.mlab-step-key-load",
    "knowledge.mlab-step-key-thru",
    "knowledge.mlab-solt-loop",
    "knowledge.mlab-guide-title",
    "knowledge.mlab-guide-intro",
    "knowledge.mlab-guide-no",
    "knowledge.mlab-guide-symptom",
    "knowledge.mlab-guide-why",
    "knowledge.mlab-traps-aria",
    "knowledge.mlab-tag-directivity",
    "knowledge.mlab-tag-field",
    "measurement.lab-title",
    "measurement.lab-subtitle",
    "measurement.swr-demo-hint",
    "measurement.line-loss",
    "measurement.line-loss-name",
    "measurement.directivity-note",
    "measurement.solt-hint",
    "measurement.solt-next",
    "knowledge.wspr-segment-count",
    "knowledge.el-group-count",
    "exam.formula-item-count",
    "knowledge.fl-readout-aria",
    "knowledge.fl-readpath-aria",
    "knowledge.pol-readpath-label",
    "knowledge.anz-scope-label",
    "knowledge.at-sweep-flag",
    "tools.stub-match-short",
    "tools.stub-match-open",
    "knowledge.vna-solt-load",
    "knowledge.vna-solt-thru",
    "morse.match-label",
    "knowledge.fl-chain-feedline",
    "contest.power",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

#[test]
fn counts_and_meta_derive_from_core_tables() {
  assert_eq!(MEASUREMENT_LAB_DEMOS, 2);
  assert_eq!(SOLT_STEPS.len(), SOLT_STEP_META.len());
  assert_eq!(SWR_PITFALLS.len(), SWR_PITFALL_META.len());
  assert_eq!(measurement_lab_segment_count(), 18);
  assert_eq!(demo_count_text(), "2 台演示");
  assert_eq!(standard_count_text(), "4 件校准");
  assert_eq!(pitfall_count_text(), "5 条陷阱");
  assert_eq!(segment_count_text(), "18 段文字");
  assert_eq!(
    mask_meta_text(),
    "交互演示 A · 表头 3.0 : 1 · 损耗 0.2–3.0 dB"
  );
  assert_eq!(
    slider_hint_text(),
    "拖动 0.2 – 3.0 dB，曲线与读数即时更新；步进 0.1 dB。"
  );
  assert_eq!(readout_demos_sub(), "掩盖曲线 / SOLT 分步");
  assert_eq!(readout_standards_sub(), "短路 / 开路 / 负载 / 直通");
  assert_eq!(readout_pitfalls_sub(), "驻波 / 功率 / 场强");
  assert_eq!(readout_strings_sub(), "4 步 × 2 + 5 条 × 2");
  assert_eq!(trap_meta_text(), "5 条");
  assert_eq!(traps_aria_text(), "读数陷阱 5 条");
  assert_eq!(solt_meta_text(0), "交互演示 B · 4 件套 · 当前 01 / 04");
  assert_eq!(solt_loop_text(), "下一步按 S → O → L → T 循环");
  assert_eq!(
    bench_aria_text(),
    "实验台示意：电台经驻波表与馈线接天线；正向波到天线，反射波回程被馈线损耗衰减，所以表头读到 3.0 时天线端约 3.6；只画路径，不标功率或频率。"
  );
  assert_eq!(
    chart_note_text(),
    "曲线只表达「损耗把读数拉低」的形态；纵轴在 12:1 截断，数值由表头读数与单程损耗反推。"
  );
}

#[test]
fn readpath_and_tones_follow_the_design_order() {
  assert_eq!(
    super::READPATH.map(|(no, _, tone)| (no, tone)),
    [("01", "blue"), ("02", "gold"), ("03", "accent")]
  );
  assert_eq!(super::READOUT_TONES, ["blue", "gold", "accent", "violet"]);
  assert_eq!(
    SOLT_STEP_META
      .iter()
      .map(|meta| meta.letter)
      .collect::<Vec<_>>(),
    ["S", "O", "L", "T"]
  );
  assert_eq!(
    SWR_PITFALL_META
      .iter()
      .map(|meta| meta.tone)
      .collect::<Vec<_>>(),
    ["violet", "blue", "red", "gold", "accent"]
  );
}

#[test]
fn chart_markup_draws_curve_points_and_clamps() {
  let markup = mask_chart_markup(0.5, false);
  assert!(markup.contains(r#"<polyline class="md-mlab-chart-diag""#));
  assert!(markup.contains(r#"<polyline class="md-mlab-chart-curve""#));
  assert!(markup.contains(r#"<polygon class="md-mlab-chart-shade""#));
  assert!(markup.contains("METER 3.0"));
  assert!(markup.contains("TRUE 3.6"));
  assert!(markup.contains("CLAMP 12:1"));
  assert_eq!(CHART_VIEW_WIDTH, 560.0);
  assert_eq!(CHART_VIEW_HEIGHT, 312.0);
  let comma = mask_chart_markup(0.5, true);
  assert!(comma.contains("METER 3,0"));
  assert!(comma.contains("TRUE 3,6"));
  // 上限 3.0 dB 时真值远高于 12:1，曲线必须截断在画布顶沿 y=44，不越过 viewBox。
  let high = mask_chart_markup(3.0, false);
  assert!(high.contains("TRUE 843.3"));
  assert!(high.contains(",44.0"), "曲线应截断在 12:1（y=44）");
  assert!(
    high.contains("d=\"M64.0 44.0V268.0H536.0\""),
    "坐标轴固定在画布内"
  );
}
